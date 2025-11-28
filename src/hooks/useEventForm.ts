import { useCallback, useEffect, useState } from 'react';
import { useRecoilState } from 'recoil';
import { eventFormAtom, isSubmittingAtom } from '../store/atoms/eventAtom';
import type { EventDateTime, Location, CustomizableModule, QASection } from '../types/event';
import { useAuth } from './useAuth';
import { createEvent, updateEvent, getEventById } from '../services/firebase/firestore';
import { uploadEventImage } from '../services/firebase/storage';

export type DraftError = 'access_denied' | 'not_found' | 'not_owner' | null;

export const useEventForm = (draftId?: string, onDraftError?: (error: DraftError) => void) => {
  const [formState, setFormState] = useRecoilState(eventFormAtom);
  const [isSubmitting, setIsSubmitting] = useRecoilState(isSubmittingAtom);
  const [isSavingDraft, setIsSavingDraft] = useState(false);
  const [isLoadingDraft, setIsLoadingDraft] = useState(false);
  const [draftError, setDraftError] = useState<DraftError>(null);
  const { user, isLoading: isAuthLoading } = useAuth();

  // Load draft if draftId is provided - only after auth is ready
  useEffect(() => {
    const loadDraft = async () => {
      // Wait for auth to be ready before attempting to load draft
      if (isAuthLoading) return;
      
      if (!draftId) {
        setDraftError(null);
        return;
      }

      // Must be authenticated to access drafts
      if (!user) {
        setDraftError('access_denied');
        onDraftError?.('access_denied');
        return;
      }

      setIsLoadingDraft(true);
      setDraftError(null);

      try {
        const eventData = await getEventById(draftId);
        
        if (!eventData) {
          setDraftError('not_found');
          onDraftError?.('not_found');
          return;
        }

        // Verify ownership - draft can only be accessed by owner
        if (eventData.userId !== user.uid) {
          setDraftError('not_owner');
          onDraftError?.('not_owner');
          return;
        }

        if (eventData.isDraft) {
          setFormState({
            title: eventData.title,
            flyerImage: null,
            flyerImagePreview: eventData.flyerImage,
            backgroundImage: null,
            backgroundImagePreview: eventData.backgroundImage,
            dateTime: eventData.dateTime,
            location: eventData.location,
            costPerPerson: eventData.costPerPerson,
            description: eventData.description,
            customModules: eventData.customModules,
            qaSection: eventData.qaSection || { enabled: false, items: [] },
          });
        }
      } catch (error: unknown) {
        console.error('Failed to load draft:', error);
        // Firestore permission denied errors
        const errorMessage = error instanceof Error ? error.message : String(error);
        if (errorMessage.includes('permission') || errorMessage.includes('PERMISSION_DENIED')) {
          setDraftError('access_denied');
          onDraftError?.('access_denied');
        } else {
          setDraftError('not_found');
          onDraftError?.('not_found');
        }
      } finally {
        setIsLoadingDraft(false);
      }
    };

    loadDraft();
  }, [draftId, setFormState, user, isAuthLoading, onDraftError]);

  const updateTitle = useCallback(
    (title: string) => {
      setFormState((prev) => ({ ...prev, title }));
    },
    [setFormState]
  );

  const updateFlyerImage = useCallback(
    (file: File | null) => {
      if (file) {
        const preview = URL.createObjectURL(file);
        setFormState((prev) => ({
          ...prev,
          flyerImage: file,
          flyerImagePreview: preview,
        }));
      } else {
        setFormState((prev) => ({
          ...prev,
          flyerImage: null,
          flyerImagePreview: null,
        }));
      }
    },
    [setFormState]
  );

  const updateBackgroundImage = useCallback(
    (file: File | null) => {
      if (file) {
        const preview = URL.createObjectURL(file);
        setFormState((prev) => ({
          ...prev,
          backgroundImage: file,
          backgroundImagePreview: preview,
        }));
      } else {
        setFormState((prev) => ({
          ...prev,
          backgroundImage: null,
          backgroundImagePreview: null,
        }));
      }
    },
    [setFormState]
  );

  const updateDateTime = useCallback(
    (dateTime: EventDateTime | null) => {
      setFormState((prev) => ({ ...prev, dateTime }));
    },
    [setFormState]
  );

  const updateLocation = useCallback(
    (location: Location | null) => {
      setFormState((prev) => ({ ...prev, location }));
    },
    [setFormState]
  );

  const updateCost = useCallback(
    (costPerPerson: number | null) => {
      setFormState((prev) => ({ ...prev, costPerPerson }));
    },
    [setFormState]
  );

  const updateDescription = useCallback(
    (description: string) => {
      setFormState((prev) => ({ ...prev, description }));
    },
    [setFormState]
  );

  const updateCustomModules = useCallback(
    (customModules: CustomizableModule[]) => {
      setFormState((prev) => ({ ...prev, customModules }));
    },
    [setFormState]
  );

  const updateQASection = useCallback(
    (qaSection: QASection) => {
      setFormState((prev) => ({ ...prev, qaSection }));
    },
    [setFormState]
  );

  const resetForm = useCallback(() => {
    setFormState({
      title: '',
      flyerImage: null,
      flyerImagePreview: null,
      backgroundImage: null,
      backgroundImagePreview: null,
      dateTime: null,
      location: null,
      costPerPerson: null,
      description: '',
      customModules: [
        { id: 'module-1', type: 'quickLink', title: 'Quick Links', icon: '🔗', enabled: false },
        { id: 'module-2', type: 'rsvp', title: 'RSVP', icon: '📬', enabled: false },
      ],
      qaSection: { enabled: false, items: [] },
    });
  }, [setFormState]);

  const saveDraft = useCallback(async (phoneNumber: string, existingDraftId?: string): Promise<string | null> => {
    if (!user) {
      console.error('User must be authenticated to save a draft');
      return null;
    }

    setIsSavingDraft(true);

    try {
      // Generate a temporary ID for image uploads
      const tempEventId = existingDraftId || `temp_${Date.now()}`;

      // Upload images if present (and not already uploaded)
      let flyerImageUrl: string | null = formState.flyerImagePreview;
      let backgroundImageUrl: string | null = formState.backgroundImagePreview;

      if (formState.flyerImage) {
        flyerImageUrl = await uploadEventImage(
          formState.flyerImage,
          user.uid,
          tempEventId,
          'flyer'
        );
      }

      if (formState.backgroundImage) {
        backgroundImageUrl = await uploadEventImage(
          formState.backgroundImage,
          user.uid,
          tempEventId,
          'background'
        );
      }

      // Deep clone using JSON to completely detach from Recoil's frozen state
      // This prevents "object is not extensible" errors from Firebase SDK
      const eventData = JSON.parse(JSON.stringify({
        userId: user.uid,
        phoneNumber,
        title: formState.title,
        flyerImage: flyerImageUrl,
        backgroundImage: backgroundImageUrl,
        dateTime: formState.dateTime,
        location: formState.location,
        costPerPerson: formState.costPerPerson,
        description: formState.description,
        customModules: formState.customModules,
        qaSection: formState.qaSection,
        isLive: false,
        isDraft: true,
      }));

      if (existingDraftId) {
        await updateEvent(existingDraftId, eventData);
        return existingDraftId;
      } else {
        const docRef = await createEvent(eventData);
        return docRef.id;
      }
    } catch (error) {
      console.error('Failed to save draft:', error);
      return null;
    } finally {
      setIsSavingDraft(false);
    }
  }, [user, formState]);

  const submitEvent = useCallback(async (existingDraftId?: string): Promise<string | null> => {
    if (!user) {
      console.error('User must be authenticated to create an event');
      return null;
    }

    setIsSubmitting(true);

    try {
      // Generate a temporary ID for image uploads
      const tempEventId = existingDraftId || `temp_${Date.now()}`;

      // Upload images if present (and not already uploaded)
      let flyerImageUrl: string | null = formState.flyerImagePreview;
      let backgroundImageUrl: string | null = formState.backgroundImagePreview;

      if (formState.flyerImage) {
        flyerImageUrl = await uploadEventImage(
          formState.flyerImage,
          user.uid,
          tempEventId,
          'flyer'
        );
      }

      if (formState.backgroundImage) {
        backgroundImageUrl = await uploadEventImage(
          formState.backgroundImage,
          user.uid,
          tempEventId,
          'background'
        );
      }

      // Deep clone using JSON to completely detach from Recoil's frozen state
      // This prevents "object is not extensible" errors from Firebase SDK
      const eventData = JSON.parse(JSON.stringify({
        userId: user.uid,
        title: formState.title,
        flyerImage: flyerImageUrl,
        backgroundImage: backgroundImageUrl,
        dateTime: formState.dateTime,
        location: formState.location,
        costPerPerson: formState.costPerPerson,
        description: formState.description,
        customModules: formState.customModules,
        qaSection: formState.qaSection,
        isLive: true,
        isDraft: false,
      }));

      let eventId: string;
      if (existingDraftId) {
        await updateEvent(existingDraftId, eventData);
        eventId = existingDraftId;
      } else {
        const docRef = await createEvent(eventData);
        eventId = docRef.id;
      }
      
      resetForm();
      return eventId;
    } catch (error) {
      console.error('Failed to create event:', error);
      return null;
    } finally {
      setIsSubmitting(false);
    }
  }, [user, formState, setIsSubmitting, resetForm]);

  const isFormValid = (): boolean => {
    return formState.title.trim().length > 0;
  };

  return {
    formState,
    isSubmitting,
    isSavingDraft,
    isLoadingDraft,
    draftError,
    updateTitle,
    updateFlyerImage,
    updateBackgroundImage,
    updateDateTime,
    updateLocation,
    updateCost,
    updateDescription,
    updateCustomModules,
    updateQASection,
    resetForm,
    saveDraft,
    submitEvent,
    isFormValid,
  };
};
