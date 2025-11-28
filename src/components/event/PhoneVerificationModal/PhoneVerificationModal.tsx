import React, { useState, useEffect, useRef } from 'react';
import { Modal, Button, Input } from '../../common';
import { setupRecaptcha, sendPhoneVerification, verifyPhoneCode, cleanupRecaptcha } from '../../../services/firebase/auth';
import type { ConfirmationResult } from 'firebase/auth';
import styles from './PhoneVerificationModal.module.css';

interface PhoneVerificationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onVerified: (phoneNumber: string) => void;
}

export const PhoneVerificationModal: React.FC<PhoneVerificationModalProps> = ({
  isOpen,
  onClose,
  onVerified,
}) => {
  const [step, setStep] = useState<'phone' | 'code'>('phone');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [code, setCode] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmationResult, setConfirmationResult] = useState<ConfirmationResult | null>(null);
  const recaptchaInitialized = useRef(false);

  useEffect(() => {
    if (!isOpen) {
      recaptchaInitialized.current = false;
    }
    return () => {
      cleanupRecaptcha();
      recaptchaInitialized.current = false;
    };
  }, [isOpen]);

  const handleSendCode = async () => {
    if (!phoneNumber.trim()) {
      setError('Please enter a phone number');
      return;
    }

    let formattedPhone = phoneNumber.trim();
    if (!formattedPhone.startsWith('+')) {
      formattedPhone = '+1' + formattedPhone.replace(/\D/g, '');
    }

    setIsLoading(true);
    setError(null);

    try {
      await new Promise(resolve => setTimeout(resolve, 100));
      
      const recaptchaVerifier = setupRecaptcha('recaptcha-container');
      recaptchaInitialized.current = true;
      
      const result = await sendPhoneVerification(formattedPhone, recaptchaVerifier);
      setConfirmationResult(result);
      setStep('code');
    } catch (err: any) {
      console.error('Error sending verification code:', err);
      
      let errorMessage = 'Failed to send verification code';
      
      if (err?.code === 'auth/configuration-not-found') {
        errorMessage = 'Phone authentication is not enabled. Please enable it in Firebase Console.';
      } else if (err?.code === 'auth/invalid-phone-number') {
        errorMessage = 'Invalid phone number. Please include country code (e.g., +1 for US)';
      } else if (err?.code === 'auth/missing-phone-number') {
        errorMessage = 'Please enter a phone number';
      } else if (err?.code === 'auth/quota-exceeded') {
        errorMessage = 'SMS quota exceeded. Please try again later';
      } else if (err?.code === 'auth/captcha-check-failed') {
        errorMessage = 'Captcha verification failed. Please try again';
      } else if (err?.code === 'auth/too-many-requests') {
        errorMessage = 'Too many attempts. Please try again later.';
      } else if (err?.message?.includes('_canInitEmulator')) {
        errorMessage = 'Authentication error. Please refresh the page and try again.';
        cleanupRecaptcha();
      } else if (err?.message) {
        errorMessage = err.message;
      }
      
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyCode = async () => {
    if (!code.trim()) {
      setError('Please enter the verification code');
      return;
    }

    if (!confirmationResult) {
      setError('Please request a new verification code');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      await verifyPhoneCode(confirmationResult, code);
      onVerified(phoneNumber);
      handleClose();
    } catch (err: any) {
      console.error('Error verifying code:', err);
      
      let errorMessage = 'Invalid verification code. Please try again.';
      
      if (err?.code === 'auth/invalid-verification-code') {
        errorMessage = 'Invalid code. Please check and try again.';
      } else if (err?.code === 'auth/code-expired') {
        errorMessage = 'Code has expired. Please request a new one.';
      } else if (err?.message) {
        errorMessage = err.message;
      }
      
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    setStep('phone');
    setPhoneNumber('');
    setCode('');
    setError(null);
    setConfirmationResult(null);
    onClose();
  };

  return (
    <>
      <Modal isOpen={isOpen} onClose={handleClose} title="Verify Phone Number">
        <div className={styles.container}>
          {step === 'phone' ? (
            <>
              <p className={styles.description}>
                Enter your phone number to save your event as a draft. We'll send you a verification code.
              </p>
              
              <Input
                type="tel"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                placeholder="+1 (555) 123-4567"
                disabled={isLoading}
                fullWidth
              />

              {error && <p className={styles.error}>{error}</p>}

              <div className={styles.actions}>
                <Button variant="ghost" onClick={handleClose} disabled={isLoading}>
                  Cancel
                </Button>
                <Button 
                  variant="primary" 
                  onClick={handleSendCode}
                  isLoading={isLoading}
                >
                  Send Code
                </Button>
              </div>
            </>
          ) : (
            <>
              <p className={styles.description}>
                We've sent a verification code to <strong>{phoneNumber}</strong>
              </p>
              
              <Input
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="Enter 6-digit code"
                disabled={isLoading}
                fullWidth
                maxLength={6}
              />

              {error && <p className={styles.error}>{error}</p>}

              <div className={styles.actions}>
                <Button 
                  variant="ghost" 
                  onClick={() => {
                    setStep('phone');
                    setCode('');
                    setError(null);
                  }}
                  disabled={isLoading}
                >
                  Back
                </Button>
                <Button 
                  variant="primary" 
                  onClick={handleVerifyCode}
                  isLoading={isLoading}
                >
                  Verify
                </Button>
              </div>
            </>
          )}
        </div>
      </Modal>
      <div id="recaptcha-container"></div>
    </>
  );
};

