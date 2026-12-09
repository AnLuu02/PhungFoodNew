import { ReactNode } from 'react';
import { VoucherSafe } from '..';
import { CartItem } from './store.types';

export type ModalType =
  | 'comments'
  | 'details'
  | 'confirm'
  | 'orders'
  | 'success'
  | 'recipe'
  | 'voucher'
  | 'images_library'
  | 'redirect-overplay'
  | null;

export type ModalProps<T> = {
  type?: ModalType;
  opened: boolean;
  onClose: () => void;
  data: T;
};

export type ModalState = {
  opened: boolean;
  modalType: ModalType;
  modalContent: ReactNode | null;
  modalData: any;
};
export type ModalActions = {
  openModal: (type: ModalType, content?: ReactNode, data?: any) => void;
  closeModal: () => void;
};

export type VoucherModalDataProps = {
  voucher: VoucherSafe;
  products: CartItem[];
};

export type RedirectOverlayProps = {
  label: string;
  isSuccess: boolean;
  redirectUrl?: string;
  destinationLabel?: string;
  countdownSeconds?: number;
};
