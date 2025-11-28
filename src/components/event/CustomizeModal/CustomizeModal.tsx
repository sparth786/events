import React from 'react';
import { IoHelpCircleOutline } from 'react-icons/io5';
import { Modal, Button } from '../../common';
import type { QASection } from '../../../types/event';
import styles from './CustomizeModal.module.css';

interface CustomizeModalProps {
  isOpen: boolean;
  onClose: () => void;
  qaSection: QASection;
  onQASectionChange: (qaSection: QASection) => void;
}

export const CustomizeModal: React.FC<CustomizeModalProps> = ({
  isOpen,
  onClose,
  qaSection,
  onQASectionChange,
}) => {
  const toggleQA = () => {
    onQASectionChange({
      ...qaSection,
      enabled: !qaSection.enabled,
    });
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Customize Your Event" size="md">
      <div className={styles.content}>
        <p className={styles.description}>
          Add extra sections to make your event page more informative and engaging.
        </p>

        <div className={styles.modulesList}>
          <div
            className={`${styles.moduleItem} ${qaSection.enabled ? styles.enabled : ''}`}
            onClick={toggleQA}
          >
            <div className={styles.moduleIcon}>
              <IoHelpCircleOutline size={24} />
            </div>
            <div className={styles.moduleInfo}>
              <span className={styles.moduleTitle}>Question & Answer</span>
              <span className={styles.moduleDescription}>
                Add FAQs to help attendees get answers to common questions
              </span>
            </div>
            <div className={`${styles.toggle} ${qaSection.enabled ? styles.active : ''}`}>
              <span className={styles.toggleKnob} />
            </div>
          </div>
        </div>

        <div className={styles.actions}>
          <Button onClick={onClose} fullWidth>
            Done
          </Button>
        </div>
      </div>
    </Modal>
  );
};

