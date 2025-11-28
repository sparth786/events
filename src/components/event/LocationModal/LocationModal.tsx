import React, { useState, useEffect } from 'react';
import { IoLocationSharp, IoNavigate } from 'react-icons/io5';
import { Modal, Button, Input } from '../../common';
import type { Location } from '../../../types/event';
import { useGeolocation } from '../../../hooks/useGeolocation';
import styles from './LocationModal.module.css';

interface LocationModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialValue: Location | null;
  onSave: (location: Location) => void;
}

export const LocationModal: React.FC<LocationModalProps> = ({
  isOpen,
  onClose,
  initialValue,
  onSave,
}) => {
  const [address, setAddress] = useState('');
  const { location, isLoading, error, getCurrentLocation } = useGeolocation();

  useEffect(() => {
    if (initialValue) {
      setAddress(initialValue.address);
    } else {
      setAddress('');
    }
  }, [initialValue, isOpen]);

  useEffect(() => {
    if (location) {
      setAddress(location.address);
    }
  }, [location]);

  const handleGetCurrentLocation = async () => {
    await getCurrentLocation();
  };

  const handleSave = () => {
    if (address.trim()) {
      const locationData: Location = location
        ? {
            ...location,
            address: address.trim(),
          }
        : {
            address: address.trim(),
            latitude: 0,
            longitude: 0,
          };
      onSave(locationData);
      onClose();
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Set Location" size="md">
      <div className={styles.content}>
        <div className={styles.gpsSection}>
          <Button
            variant="outline"
            onClick={handleGetCurrentLocation}
            isLoading={isLoading}
            leftIcon={<IoNavigate />}
            fullWidth
          >
            Use Current Location
          </Button>
          {error && <span className={styles.error}>{error}</span>}
        </div>

        <div className={styles.divider}>
          <span>or enter address manually</span>
        </div>

        <div className={styles.field}>
          <Input
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="Enter venue address..."
            leftIcon={<IoLocationSharp />}
          />
        </div>

        <div className={styles.actions}>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={!address.trim()}>
            Save Location
          </Button>
        </div>
      </div>
    </Modal>
  );
};

