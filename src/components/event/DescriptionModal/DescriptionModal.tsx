import React, { useState, useEffect } from 'react';
import { Modal, Button } from '../../common';
import styles from './DescriptionModal.module.css';

interface DescriptionModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialValue: string;
  onSave: (description: string) => void;
}

export const DescriptionModal: React.FC<DescriptionModalProps> = ({
  isOpen,
  onClose,
  initialValue,
  onSave,
}) => {
  const [description, setDescription] = useState('');
  const maxLength = 500;

  useEffect(() => {
    setDescription(initialValue);
  }, [initialValue, isOpen]);

  const handleSave = () => {
    onSave(description.trim());
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Describe Your Event" size="md">
      <div className={styles.content}>
        <div className={styles.field}>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Tell people what your event is about, what to expect, and any important details..."
            className={styles.textarea}
            maxLength={maxLength}
            rows={6}
          />
          <div className={styles.charCount}>
            <span className={description.length >= maxLength * 0.9 ? styles.warning : ''}>
              {description.length}
            </span>
            /{maxLength}
          </div>
        </div>

        <div className={styles.actions}>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSave}>
            Save
          </Button>
        </div>
      </div>
    </Modal>
  );
};

