import { useCallback } from 'react';
import { useRecoilState } from 'recoil';
import { activeModalAtom } from '../store/atoms/eventAtom';
import type { ModalType } from '../types/event';

export const useModal = () => {
  const [activeModal, setActiveModal] = useRecoilState(activeModalAtom);

  const openModal = useCallback(
    (modalType: ModalType) => {
      setActiveModal(modalType);
    },
    [setActiveModal]
  );

  const closeModal = useCallback(() => {
    setActiveModal(null);
  }, [setActiveModal]);

  const isModalOpen = useCallback(
    (modalType: ModalType) => {
      return activeModal === modalType;
    },
    [activeModal]
  );

  return {
    activeModal,
    openModal,
    closeModal,
    isModalOpen,
  };
};
