import React, { useState, useEffect } from 'react';
import { Modal, Button } from '../../common';
import type { QAItem } from '../../../types/event';
import styles from './QAModal.module.css';

interface QAModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialValue?: QAItem | null;
  onSave: (item: QAItem) => void;
  onDelete?: () => void;
}

export const QAModal: React.FC<QAModalProps> = ({
  isOpen,
  onClose,
  initialValue,
  onSave,
  onDelete,
}) => {
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');

  useEffect(() => {
    if (isOpen) {
      setQuestion(initialValue?.question || '');
      setAnswer(initialValue?.answer || '');
    }
  }, [isOpen, initialValue]);

  const handleSave = () => {
    if (!question.trim() || !answer.trim()) return;
    
    onSave({
      id: initialValue?.id || `qa-${Date.now()}`,
      question: question.trim(),
      answer: answer.trim(),
    });
    onClose();
  };

  const handleDelete = () => {
    onDelete?.();
    onClose();
  };

  const isEditing = !!initialValue;
  const canSave = question.trim() && answer.trim();

  return (
    <Modal 
      isOpen={isOpen} 
      onClose={onClose} 
      title={isEditing ? 'Edit Q&A' : 'Add Q&A'} 
      size="md"
    >
      <div className={styles.content}>
        <div className={styles.field}>
          <label className={styles.label}>Question</label>
          <input
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Enter your question"
            className={styles.input}
            autoFocus
          />
        </div>

        <div className={styles.field}>
          <label className={styles.label}>Answer</label>
          <textarea
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            placeholder="Enter the answer"
            className={styles.textarea}
            rows={4}
          />
        </div>

        <div className={styles.actions}>
          {isEditing && onDelete && (
            <Button 
              variant="ghost" 
              onClick={handleDelete}
              className={styles.deleteBtn}
            >
              Delete
            </Button>
          )}
          <div className={styles.rightActions}>
            <Button variant="ghost" onClick={onClose}>
              Cancel
            </Button>
            <Button 
              onClick={handleSave} 
              disabled={!canSave}
            >
              {isEditing ? 'Save' : 'Add'}
            </Button>
          </div>
        </div>
      </div>
    </Modal>
  );
};

