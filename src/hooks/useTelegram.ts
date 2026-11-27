import { useEffect, useState } from 'react';
import { telegram } from '@/lib/telegram';
import type { TelegramUser } from '@/types/models';
import type { MainButtonConfig } from '@/types/telegram';

const stableHapticImpact = (style: 'light' | 'medium' | 'heavy' = 'light') =>
  telegram.hapticImpact(style);
const stableHapticNotify = (type: 'success' | 'warning' | 'error') =>
  telegram.hapticNotify(type);
const stableHapticSelection = () => telegram.hapticSelection();
const stableSetMainButton = (
  config: MainButtonConfig,
  onClick: (() => void) | null,
) => telegram.setMainButton(config, onClick);
const stableSetBackButton = (visible: boolean, onClick: (() => void) | null) =>
  telegram.setBackButton(visible, onClick);
const stableSetClosingConfirmation = (enabled: boolean) =>
  telegram.setClosingConfirmation(enabled);
const stableTriggerMainButtonClick = () => telegram.triggerMainButtonClick();
const stableTriggerBackButtonClick = () => telegram.triggerBackButtonClick();
const stableOpenInvoice = (url: string) => telegram.openInvoice(url);
const stableShareReferral = (inviteText: string) =>
  telegram.shareReferral(inviteText);

export function useTelegram() {
  const [user] = useState<TelegramUser>(() => telegram.getUser());
  const [isInTelegram] = useState<boolean>(() => telegram.isInTelegram());
  const [mainButtonState, setMainButtonState] = useState<MainButtonConfig>({
    visible: false,
    text: '',
  });
  const [backButtonVisible, setBackButtonVisible] = useState(false);

  useEffect(() => {
    telegram.initThemeAndViewport();
    const unsubMain = telegram.subscribeMainButton(setMainButtonState);
    const unsubBack = telegram.subscribeBackButton(setBackButtonVisible);
    return () => {
      unsubMain();
      unsubBack();
    };
  }, []);

  return {
    user,
    isInTelegram,
    initData: telegram.getInitData(),
    mainButtonState,
    backButtonVisible,
    hapticImpact: stableHapticImpact,
    hapticNotify: stableHapticNotify,
    hapticSelection: stableHapticSelection,
    setMainButton: stableSetMainButton,
    setBackButton: stableSetBackButton,
    setClosingConfirmation: stableSetClosingConfirmation,
    triggerMainButtonClick: stableTriggerMainButtonClick,
    triggerBackButtonClick: stableTriggerBackButtonClick,
    openInvoice: stableOpenInvoice,
    shareReferral: stableShareReferral,
  };
}
