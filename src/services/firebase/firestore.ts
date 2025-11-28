import {
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  getDoc,
  getDocs,
  query,
  where,
  orderBy,
  type DocumentData,
  type QueryConstraint,
  type DocumentReference,
} from 'firebase/firestore';
import { db } from './config';
import type { EventData } from '../../types/event';

// Collection names
export const COLLECTIONS = {
  EVENTS: 'events',
  USERS: 'users',
} as const;

// Helper to deep clone data (handles frozen Recoil state)
// JSON parse/stringify creates completely new mutable objects
const deepClone = <T>(data: T): T => {
  return JSON.parse(JSON.stringify(data));
};

// Generic CRUD operations
export const createDocument = async <T extends DocumentData>(
  collectionName: string,
  data: T
): Promise<DocumentReference> => {
  const clonedData = deepClone(data);
  return addDoc(collection(db, collectionName), {
    ...clonedData,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  });
};

export const updateDocument = async <T extends Partial<DocumentData>>(
  collectionName: string,
  docId: string,
  data: T
): Promise<void> => {
  const docRef = doc(db, collectionName, docId);
  const clonedData = deepClone(data);
  return updateDoc(docRef, {
    ...clonedData,
    updatedAt: new Date().toISOString(),
  });
};

export const deleteDocument = async (
  collectionName: string,
  docId: string
): Promise<void> => {
  const docRef = doc(db, collectionName, docId);
  return deleteDoc(docRef);
};

export const getDocument = async <T>(
  collectionName: string,
  docId: string
): Promise<T | null> => {
  const docRef = doc(db, collectionName, docId);
  const docSnap = await getDoc(docRef);
  
  if (docSnap.exists()) {
    return { id: docSnap.id, ...docSnap.data() } as T;
  }
  return null;
};

export const getDocuments = async <T>(
  collectionName: string,
  ...constraints: QueryConstraint[]
): Promise<T[]> => {
  const q = query(collection(db, collectionName), ...constraints);
  const querySnapshot = await getDocs(q);
  
  return querySnapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  })) as T[];
};

// Event-specific operations
export const createEvent = async (eventData: Omit<EventData, 'id'>): Promise<DocumentReference> => {
  return createDocument(COLLECTIONS.EVENTS, eventData);
};

export const updateEvent = async (
  eventId: string,
  eventData: Partial<EventData>
): Promise<void> => {
  return updateDocument(COLLECTIONS.EVENTS, eventId, eventData);
};

export const getEventsByUser = async (userId: string): Promise<EventData[]> => {
  return getDocuments<EventData>(
    COLLECTIONS.EVENTS,
    where('userId', '==', userId),
    orderBy('createdAt', 'desc')
  );
};

export const getEventById = async (eventId: string): Promise<EventData | null> => {
  return getDocument<EventData>(COLLECTIONS.EVENTS, eventId);
};

export { where, orderBy };

