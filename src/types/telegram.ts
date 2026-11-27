export interface MainButtonConfig {
  visible: boolean;
  text: string;
  disabled?: boolean;
  progress?: boolean;
  color?: string;
  textColor?: string;
}

export interface BackButtonConfig {
  visible: boolean;
}

export type InvoiceStatus = 'paid' | 'cancelled' | 'failed' | 'pending';

export interface TelegramContextState {
  isReady: boolean;
  isInTelegram: boolean;
  initData: string;
  platform: string;
  colorScheme: 'dark' | 'light';
}
