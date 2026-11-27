import WebApp from '@twa-dev/sdk';
import type { TelegramUser } from '@/types/models';
import type { InvoiceStatus, MainButtonConfig } from '@/types/telegram';

export const DEV_MOCK_USER: TelegramUser = {
  id: 774129850,
  first_name: '',
  last_name: '',
  language_code: 'uz',
};

type Listener<T> = (value: T) => void;

class TelegramAdapter {
  private mainButtonConfig: MainButtonConfig = {
    visible: false,
    text: '',
    disabled: false,
    progress: false,
  };
  private mainButtonCallback: (() => void) | null = null;
  private backButtonVisible = false;
  private backButtonCallback: (() => void) | null = null;

  private mainListeners = new Set<Listener<MainButtonConfig>>();
  private backListeners = new Set<Listener<boolean>>();

  isInTelegram(): boolean {
    if (typeof window === 'undefined') return false;
    return Boolean(WebApp.initData && WebApp.initData.length > 0);
  }

  getInitData(): string {
    return WebApp.initData || '';
  }

  getUser(): TelegramUser {
    const user = WebApp.initDataUnsafe?.user;
    if (user && user.id) {
      return {
        id: user.id,
        first_name: user.first_name,
        last_name: user.last_name,
        username: user.username,
        photo_url: user.photo_url,
        language_code: user.language_code,
      };
    }
    return DEV_MOCK_USER;
  }

  initThemeAndViewport(): void {
    try {
      WebApp.ready();
      WebApp.expand();

      if (WebApp.isVersionAtLeast('6.1')) {
        WebApp.setHeaderColor('#ffffff');
        WebApp.setBackgroundColor('#f8fafc');
      }

      if (WebApp.isVersionAtLeast('7.7')) {
        WebApp.disableVerticalSwipes();
      }
    } catch {
      // Brauzer muhitida SDK metodlari cheklangan bo'lishi mumkin
    }
  }

  hapticImpact(style: 'light' | 'medium' | 'heavy' = 'light'): void {
    try {
      if (WebApp.isVersionAtLeast('6.1')) {
        WebApp.HapticFeedback.impactOccurred(style);
      }
    } catch {
      // No-op outside Telegram
    }
  }

  hapticNotify(type: 'success' | 'warning' | 'error'): void {
    try {
      if (WebApp.isVersionAtLeast('6.1')) {
        WebApp.HapticFeedback.notificationOccurred(type);
      }
    } catch {
      // No-op outside Telegram
    }
  }

  hapticSelection(): void {
    try {
      if (WebApp.isVersionAtLeast('6.1')) {
        WebApp.HapticFeedback.selectionChanged();
      }
    } catch {
      // No-op outside Telegram
    }
  }

  setClosingConfirmation(enabled: boolean): void {
    try {
      if (!WebApp.isVersionAtLeast('6.2')) return;
      if (enabled) {
        WebApp.enableClosingConfirmation();
      } else {
        WebApp.disableClosingConfirmation();
      }
    } catch {
      // No-op outside Telegram
    }
  }

  setMainButton(config: MainButtonConfig, onClick: (() => void) | null): void {
    if (this.mainButtonCallback) {
      try {
        WebApp.MainButton.offClick(this.mainButtonCallback);
      } catch {
        // ignore
      }
    }

    this.mainButtonConfig = config;
    this.mainButtonCallback = onClick;

    try {
      if (this.isInTelegram()) {
        if (config.visible) {
          WebApp.MainButton.setParams({
            text: config.text,
            color: config.color ?? '#16a34a',
            text_color: config.textColor ?? '#ffffff',
            is_active: !config.disabled,
            is_visible: true,
          });
          if (config.progress) {
            WebApp.MainButton.showProgress(false);
          } else {
            WebApp.MainButton.hideProgress();
          }
          if (onClick) {
            WebApp.MainButton.onClick(onClick);
          }
        } else {
          WebApp.MainButton.hideProgress();
          WebApp.MainButton.hide();
        }
      }
    } catch {
      // Brauzer fallback bar ko'rsatiladi
    }

    this.mainListeners.forEach((fn) => fn(this.mainButtonConfig));
  }

  triggerMainButtonClick(): void {
    if (this.mainButtonConfig.disabled || this.mainButtonConfig.progress) return;
    this.mainButtonCallback?.();
  }

  setBackButton(visible: boolean, onClick: (() => void) | null): void {
    if (this.backButtonCallback) {
      try {
        WebApp.BackButton.offClick(this.backButtonCallback);
      } catch {
        // ignore
      }
    }

    this.backButtonVisible = visible;
    this.backButtonCallback = onClick;

    try {
      if (this.isInTelegram() && WebApp.isVersionAtLeast('6.1')) {
        if (visible) {
          WebApp.BackButton.show();
          if (onClick) {
            WebApp.BackButton.onClick(onClick);
          }
        } else {
          WebApp.BackButton.hide();
        }
      }
    } catch {
      // ignore
    }

    this.backListeners.forEach((fn) => fn(this.backButtonVisible));
  }

  triggerBackButtonClick(): void {
    this.backButtonCallback?.();
  }

  openInvoice(url: string): Promise<InvoiceStatus> {
    return new Promise((resolve) => {
      try {
        if (this.isInTelegram() && WebApp.isVersionAtLeast('6.1')) {
          WebApp.openInvoice(url, (status) => {
            resolve((status as InvoiceStatus) || 'cancelled');
          });
          return;
        }
      } catch {
        // fallback below
      }
      resolve('paid');
    });
  }

  shareReferral(inviteText: string): boolean {
    try {
      if (this.isInTelegram()) {
        WebApp.switchInlineQuery(inviteText, ['users', 'groups']);
        return true;
      }
    } catch {
      // fallback below
    }
    return false;
  }

  subscribeMainButton(fn: Listener<MainButtonConfig>): () => void {
    this.mainListeners.add(fn);
    fn(this.mainButtonConfig);
    return () => this.mainListeners.delete(fn);
  }

  subscribeBackButton(fn: Listener<boolean>): () => void {
    this.backListeners.add(fn);
    fn(this.backButtonVisible);
    return () => this.backListeners.delete(fn);
  }
}

export const telegram = new TelegramAdapter();
