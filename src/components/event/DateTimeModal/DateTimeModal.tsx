import React, { useState, useEffect } from 'react';
import { Modal, Button, Input } from '../../common';
import type { EventDateTime } from '../../../types/event';
import styles from './DateTimeModal.module.css';

interface DateTimeModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialValue: EventDateTime | null;
  onSave: (dateTime: EventDateTime) => void;
}

export const DateTimeModal: React.FC<DateTimeModalProps> = ({
  isOpen,
  onClose,
  initialValue,
  onSave,
}) => {
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');

  useEffect(() => {
    if (initialValue) {
      setDate(initialValue.date);
      setTime(initialValue.time);
    } else {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      setDate(tomorrow.toISOString().split('T')[0]);
      setTime('19:00');
    }
  }, [initialValue, isOpen]);

  const handleSave = () => {
    if (date && time) {
      onSave({
        date,
        time,
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      });
      onClose();
    }
  };

  const formatDateForDisplay = (dateStr: string): string => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Set Date & Time" size="sm">
      <div className={styles.content}>
        <div className={styles.field}>
          <label className={styles.label}>Date</label>
          <Input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            min={new Date().toISOString().split('T')[0]}
          />
          {date && (
            <span className={styles.preview}>{formatDateForDisplay(date)}</span>
          )}
        </div>

        <div className={styles.field}>
          <label className={styles.label}>Time</label>
          <Input
            type="time"
            value={time}
            onChange={(e) => setTime(e.target.value)}
          />
        </div>

        <div className={styles.actions}>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={!date || !time}>
            Save
          </Button>
        </div>
      </div>
    </Modal>
  );
};

