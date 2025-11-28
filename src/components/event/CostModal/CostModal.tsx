import React, { useState, useEffect } from 'react';
import { Modal, Button, Input } from '../../common';
import styles from './CostModal.module.css';

interface CostModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialValue: number | null;
  onSave: (cost: number | null) => void;
}

export const CostModal: React.FC<CostModalProps> = ({
  isOpen,
  onClose,
  initialValue,
  onSave,
}) => {
  const [cost, setCost] = useState('');
  const [isFree, setIsFree] = useState(false);

  useEffect(() => {
    if (initialValue !== null && initialValue > 0) {
      setCost(initialValue.toString());
      setIsFree(false);
    } else if (initialValue === 0) {
      setCost('');
      setIsFree(true);
    } else {
      setCost('');
      setIsFree(false);
    }
  }, [initialValue, isOpen]);

  const handleCostChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    if (/^\d*\.?\d{0,2}$/.test(value)) {
      setCost(value);
      if (value) {
        setIsFree(false);
      }
    }
  };

  const handleFreeToggle = () => {
    setIsFree(!isFree);
    if (!isFree) {
      setCost('');
    }
  };

  const handleSave = () => {
    if (isFree) {
      onSave(0);
    } else if (cost) {
      onSave(parseFloat(cost));
    } else {
      onSave(null);
    }
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Set Cost Per Person" size="sm">
      <div className={styles.content}>
        <div className={styles.freeToggle}>
          <label className={styles.checkboxLabel}>
            <input
              type="checkbox"
              checked={isFree}
              onChange={handleFreeToggle}
              className={styles.checkbox}
            />
            <span className={styles.checkmark} />
            This is a free event
          </label>
        </div>

        {!isFree && (
          <div className={styles.field}>
            <label className={styles.label}>Cost per person</label>
            <div className={styles.inputWrapper}>
              <span className={styles.currency}>$</span>
              <Input
                type="text"
                inputMode="decimal"
                value={cost}
                onChange={handleCostChange}
                placeholder="0.00"
                className={styles.costInput}
              />
            </div>
          </div>
        )}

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

