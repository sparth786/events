import React, { useRef } from 'react';
import { IoImageOutline, IoCamera } from 'react-icons/io5';
import styles from './ImagePicker.module.css';

interface ImagePickerProps {
  imagePreview: string | null;
  onImageSelect: (file: File) => void;
  aspectRatio?: 'square' | 'portrait' | 'landscape';
  placeholder?: string;
  className?: string;
}

export const ImagePicker: React.FC<ImagePickerProps> = ({
  imagePreview,
  onImageSelect,
  aspectRatio = 'portrait',
  placeholder = 'Click to upload image',
  className,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        alert('Please select an image file');
        return;
      }

      if (file.size > 10 * 1024 * 1024) {
        alert('Image size must be less than 10MB');
        return;
      }

      onImageSelect(file);
    }
  };

  const containerClasses = [
    styles.container,
    styles[aspectRatio],
    imagePreview ? styles.hasImage : '',
    className || '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={containerClasses} onClick={handleClick}>
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className={styles.hiddenInput}
      />
      
      {imagePreview ? (
        <>
          <img
            src={imagePreview}
            alt="Selected"
            className={styles.preview}
          />
          <div className={styles.overlay}>
            <IoCamera size={28} />
            <span>Change Image</span>
          </div>
        </>
      ) : (
        <div className={styles.placeholder}>
          <IoImageOutline size={48} />
          <span>{placeholder}</span>
        </div>
      )}
    </div>
  );
};

