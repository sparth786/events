import {
  ref,
  uploadBytes,
  getDownloadURL,
  deleteObject,
  type UploadResult,
} from 'firebase/storage';
import { storage } from './config';

export const uploadImage = async (
  file: File,
  path: string
): Promise<{ url: string; result: UploadResult }> => {
  const storageRef = ref(storage, path);
  const result = await uploadBytes(storageRef, file);
  const url = await getDownloadURL(result.ref);
  return { url, result };
};

export const uploadEventImage = async (
  file: File,
  userId: string,
  eventId: string,
  imageType: 'flyer' | 'background'
): Promise<string> => {
  const timestamp = Date.now();
  const extension = file.name.split('.').pop();
  const path = `events/${userId}/${eventId}/${imageType}_${timestamp}.${extension}`;
  
  const { url } = await uploadImage(file, path);
  return url;
};

export const deleteImage = async (path: string): Promise<void> => {
  const storageRef = ref(storage, path);
  return deleteObject(storageRef);
};

export const getImageUrl = async (path: string): Promise<string> => {
  const storageRef = ref(storage, path);
  return getDownloadURL(storageRef);
};

