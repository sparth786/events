import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  IoSparkles,
  IoArrowForward,
  IoTrashOutline,
  IoSaveOutline,
  IoCheckmarkCircleOutline,
  IoAlertCircleOutline,
} from 'react-icons/io5';
import { Header } from '../../components/layout';
import { Card, Button } from '../../components/common';
import {
  ImagePicker,
  DateTimeModal,
  LocationModal,
  CostModal,
  DescriptionModal,
  CustomizeModal,
  PhoneVerificationModal,
  QAModal,
  EventDisplay,
  type EventDisplayData,
} from '../../components/event';
import { useEventForm, useModal, useAuth } from '../../hooks';
import type { DraftError } from '../../hooks/useEventForm';
import type { QAItem } from '../../types/event';
import styles from './EventCreator.module.css';

export const EventCreator: React.FC = () => {
  const navigate = useNavigate();
  const [draftId, setDraftId] = useState<string | undefined>(undefined);
  const [verifiedPhone, setVerifiedPhone] = useState<string | null>(null);
  const [showSaveSuccess, setShowSaveSuccess] = useState(false);
  const [draftAccessError, setDraftAccessError] = useState<string | null>(null);
  const [qaModalOpen, setQaModalOpen] = useState(false);
  const [editingQA, setEditingQA] = useState<QAItem | null>(null);
  const { user, isAuthenticated } = useAuth();

  const handleDraftError = useCallback((error: DraftError) => {
    window.history.pushState({}, '', window.location.pathname);
    setDraftId(undefined);
    
    switch (error) {
      case 'access_denied':
        setDraftAccessError('You do not have permission to access this draft. Please sign in with the account that created it.');
        break;
      case 'not_owner':
        setDraftAccessError('This draft belongs to another account. You can only access your own drafts.');
        break;
      case 'not_found':
        setDraftAccessError('This draft could not be found. It may have been deleted.');
        break;
      default:
        setDraftAccessError(null);
    }
    
    setTimeout(() => setDraftAccessError(null), 5000);
  }, []);

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const id = urlParams.get('draft');
    if (id) {
      setDraftId(id);
    }
  }, []);

  useEffect(() => {
    if (isAuthenticated && user?.phoneNumber && !verifiedPhone) {
      setVerifiedPhone(user.phoneNumber);
    }
  }, [isAuthenticated, user, verifiedPhone]);

  const {
    formState,
    isSubmitting,
    isSavingDraft,
    isLoadingDraft,
    updateTitle,
    updateFlyerImage,
    updateBackgroundImage,
    updateDateTime,
    updateLocation,
    updateCost,
    updateDescription,
    updateQASection,
    saveDraft,
    submitEvent,
  } = useEventForm(draftId, handleDraftError);

  const { activeModal, openModal, closeModal } = useModal();

  const handlePhoneVerified = async (phoneNumber: string) => {
    setVerifiedPhone(phoneNumber);
    const savedDraftId = await saveDraft(phoneNumber, draftId);
    if (savedDraftId) {
      setDraftId(savedDraftId);
      const newUrl = `${window.location.pathname}?draft=${savedDraftId}`;
      window.history.pushState({}, '', newUrl);
      setShowSaveSuccess(true);
      setTimeout(() => setShowSaveSuccess(false), 3000);
    }
  };

  const handleSaveDraft = () => {
    if (verifiedPhone) {
      saveDraft(verifiedPhone, draftId).then((savedDraftId) => {
        if (savedDraftId) {
          setDraftId(savedDraftId);
          const newUrl = `${window.location.pathname}?draft=${savedDraftId}`;
          window.history.pushState({}, '', newUrl);
          setShowSaveSuccess(true);
          setTimeout(() => setShowSaveSuccess(false), 3000);
        }
      });
    } else {
      openModal('phoneVerification');
    }
  };

  const handleGoLive = async () => {
    const eventId = await submitEvent(draftId);
    if (eventId) {
      console.log('Event created with ID:', eventId);
      navigate(`/${eventId}`);
    }
  };

  const openQAModal = (item?: QAItem) => {
    setEditingQA(item || null);
    setQaModalOpen(true);
  };

  const handleQASave = (item: QAItem) => {
    if (editingQA) {
      updateQASection({
        ...formState.qaSection,
        items: formState.qaSection.items.map((qa) =>
          qa.id === item.id ? item : qa
        ),
      });
    } else {
      updateQASection({
        ...formState.qaSection,
        items: [...formState.qaSection.items, item],
      });
    }
  };

  const handleQADelete = () => {
    if (editingQA) {
      updateQASection({
        ...formState.qaSection,
        items: formState.qaSection.items.filter((qa) => qa.id !== editingQA.id),
      });
    }
  };

  const displayData: EventDisplayData = {
    title: formState.title,
    flyerImage: formState.flyerImagePreview,
    backgroundImage: formState.backgroundImagePreview,
    dateTime: formState.dateTime,
    location: formState.location,
    costPerPerson: formState.costPerPerson,
    description: formState.description,
    customModules: [],
    qaSection: formState.qaSection,
  };

  const phoneSection = (
    <div className={styles.phoneSection}>
      <Card padding="sm" className={styles.phoneCard}>
        <div className={styles.phoneContent} onClick={() => !verifiedPhone && openModal('phoneVerification')}>
          <span className={styles.phoneIcon}>
          💾
          </span>
          <span className={verifiedPhone ? styles.phoneValue : styles.phonePlaceholder}>
            {verifiedPhone || 'Enter phone number to save the draft'}
          </span>
          {!verifiedPhone && (
            <button className={styles.phoneArrow}>
              <IoArrowForward size={18} />
            </button>
          )}
        </div>
      </Card>
    </div>
  );

  const actionButtons = (
    <Button
      variant="primary"
      fullWidth
      size="lg"
      onClick={handleGoLive}
      isLoading={isSubmitting}
      leftIcon={<IoSparkles size={20} />}
      className={styles.goLiveBtn}
    >
      Go live
    </Button>
  );

  const wrapperStyle = formState.backgroundImagePreview
    ? {
        backgroundImage: `url(${formState.backgroundImagePreview})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundAttachment: 'fixed',
      }
    : {};

  return (
    <div className={`${styles.wrapper} ${formState.backgroundImagePreview ? styles.hasBackground : ''}`} style={wrapperStyle}>
      {formState.backgroundImagePreview && <div className={styles.bgOverlay} />}
      <Header />
      
      {draftAccessError && (
        <div className={styles.errorBanner}>
          <IoAlertCircleOutline size={20} />
          <span>{draftAccessError}</span>
          <button 
            className={styles.errorDismiss} 
            onClick={() => setDraftAccessError(null)}
          >
            ×
          </button>
        </div>
      )}

      {isLoadingDraft && (
        <div className={styles.loadingBanner}>
          <span>Loading draft...</span>
        </div>
      )}
      
      <div className={styles.saveDraftContainer}>
        <Button
          variant="secondary"
          onClick={handleSaveDraft}
          isLoading={isSavingDraft}
          leftIcon={showSaveSuccess ? <IoCheckmarkCircleOutline size={18} /> : <IoSaveOutline size={18} />}
          className={styles.saveDraftBtn}
        >
          {showSaveSuccess ? 'Saved!' : 'Save Draft'}
        </Button>
      </div>

      <EventDisplay
        data={displayData}
        mode="edit"
        onTitleChange={updateTitle}
        onFlyerImageChange={updateFlyerImage}
        onDateTimeClick={() => openModal('dateTime')}
        onLocationClick={() => openModal('location')}
        onCostClick={() => openModal('cost')}
        onDescriptionClick={() => openModal('description')}
        onCustomizeClick={() => openModal('customize')}
        onChangeBackgroundClick={() => openModal('background')}
        phoneSection={phoneSection}
        actionButtons={actionButtons}
        showQuickAdd={true}
        onAddQA={() => openQAModal()}
        onEditQA={(item) => openQAModal(item)}
      />

      <PhoneVerificationModal
        isOpen={activeModal === 'phoneVerification'}
        onClose={closeModal}
        onVerified={handlePhoneVerified}
      />

      <DateTimeModal
        isOpen={activeModal === 'dateTime'}
        onClose={closeModal}
        initialValue={formState.dateTime}
        onSave={updateDateTime}
      />

      <LocationModal
        isOpen={activeModal === 'location'}
        onClose={closeModal}
        initialValue={formState.location}
        onSave={updateLocation}
      />

      <CostModal
        isOpen={activeModal === 'cost'}
        onClose={closeModal}
        initialValue={formState.costPerPerson}
        onSave={updateCost}
      />

      <DescriptionModal
        isOpen={activeModal === 'description'}
        onClose={closeModal}
        initialValue={formState.description}
        onSave={updateDescription}
      />

      <CustomizeModal
        isOpen={activeModal === 'customize'}
        onClose={closeModal}
        qaSection={formState.qaSection}
        onQASectionChange={updateQASection}
      />

      <QAModal
        isOpen={qaModalOpen}
        onClose={() => {
          setQaModalOpen(false);
          setEditingQA(null);
        }}
        initialValue={editingQA}
        onSave={handleQASave}
        onDelete={editingQA ? handleQADelete : undefined}
      />

      {activeModal === 'background' && (
        <div className={styles.bgModalOverlay} onClick={closeModal}>
          <div className={styles.bgModal} onClick={(e) => e.stopPropagation()}>
            <h3>Change Background</h3>
            <ImagePicker
              imagePreview={formState.backgroundImagePreview}
              onImageSelect={(file) => {
                updateBackgroundImage(file);
                closeModal();
              }}
              aspectRatio="landscape"
              placeholder="Select background image"
            />
            <div className={styles.bgModalActions}>
              {formState.backgroundImagePreview && (
                <Button
                  variant="secondary"
                  onClick={() => {
                    updateBackgroundImage(null);
                    closeModal();
                  }}
                  leftIcon={<IoTrashOutline size={16} />}
                  className={styles.bgRemoveBtn}
                >
                  Remove background
                </Button>
              )}
              <Button variant="ghost" onClick={closeModal} className={styles.bgModalClose}>
                Cancel
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

