import { atom } from 'recoil';
import type { EventFormState, ModalType, CustomizableModule, QASection } from '../../types/event';

const defaultCustomModules: CustomizableModule[] = [
  { id: 'module-1', type: 'quickLink', title: 'Quick Links', icon: '🔗', enabled: false },
  { id: 'module-2', type: 'rsvp', title: 'RSVP', icon: '📬', enabled: false },
];

const defaultQASection: QASection = {
  enabled: false,
  items: [],
};

export const eventFormAtom = atom<EventFormState>({
  key: 'eventFormAtom',
  default: {
    title: '',
    flyerImage: null,
    flyerImagePreview: null,
    backgroundImage: null,
    backgroundImagePreview: null,
    dateTime: null,
    location: null,
    costPerPerson: null,
    description: '',
    customModules: defaultCustomModules,
    qaSection: defaultQASection,
  },
  // Disable state freezing to prevent "object is not extensible" errors
  // when passing state data to Firebase SDK
  dangerouslyAllowMutability: true,
});

export const activeModalAtom = atom<ModalType>({
  key: 'activeModalAtom',
  default: null,
});

export const isSubmittingAtom = atom<boolean>({
  key: 'isSubmittingAtom',
  default: false,
});
