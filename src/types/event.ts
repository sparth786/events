export interface Location {
  address: string;
  latitude: number;
  longitude: number;
  formattedAddress?: string;
}

export interface QAItem {
  id: string;
  question: string;
  answer: string;
}

export interface QASection {
  enabled: boolean;
  items: QAItem[];
}

export interface EventDateTime {
  date: string; // ISO date string
  time: string; // HH:mm format
  timezone?: string;
}

export interface CustomizableModule {
  id: string;
  type: 'rsvp' | 'quickLink' | 'custom';
  title: string;
  icon?: string;
  data?: Record<string, unknown>;
  enabled: boolean;
}

export interface EventData {
  id?: string;
  userId: string;
  phoneNumber?: string;
  title: string;
  flyerImage: string | null;
  backgroundImage: string | null;
  dateTime: EventDateTime | null;
  location: Location | null;
  costPerPerson: number | null;
  description: string;
  customModules: CustomizableModule[];
  qaSection: QASection;
  isLive: boolean;
  isDraft?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface EventFormState {
  title: string;
  flyerImage: File | null;
  flyerImagePreview: string | null;
  backgroundImage: File | null;
  backgroundImagePreview: string | null;
  dateTime: EventDateTime | null;
  location: Location | null;
  costPerPerson: number | null;
  description: string;
  customModules: CustomizableModule[];
  qaSection: QASection;
}

export type ModalType = 
  | 'flyer'
  | 'background'
  | 'dateTime'
  | 'location'
  | 'cost'
  | 'description'
  | 'customize'
  | 'phoneVerification'
  | null;

