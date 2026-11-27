import React, { useEffect, useRef, useState } from 'react';
import { AlertCircle, CheckCircle2, Phone, UserPlus, X } from 'lucide-react';
import { useTelegram } from '@/hooks/useTelegram';
import type { RegisteredProfile } from '@/types/models';
import {
  extractUzPhoneDigits,
  formatUzPhoneDisplay,
  isValidUzPhone,
} from '@/utils/format';

interface RegistrationModalProps {
  open: boolean;
  existingProfile: RegisteredProfile | null;
  onClose: () => void;
  onSubmit: (payload: {
    firstName: string;
    lastName: string;
    phone: string;
  }) => Promise<void>;
}

export const RegistrationModal: React.FC<RegistrationModalProps> = ({
  open,
  existingProfile,
  onClose,
  onSubmit,
}) => {
  const { setBackButton, setClosingConfirmation, hapticImpact } = useTelegram();
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phoneDigits, setPhoneDigits] = useState('');
  const [errorText, setErrorText] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  // Faqat modal ochilganda bir marta boshlang'ich qiymatlarni to'ldiramiz
  useEffect(() => {
    if (!open) return;
    setFirstName(existingProfile?.firstName || '');
    setLastName(existingProfile?.lastName || '');
    setPhoneDigits(
      existingProfile?.phone ? extractUzPhoneDigits(existingProfile.phone) : '',
    );
    setErrorText('');
    setBackButton(true, () => onCloseRef.current());
    setClosingConfirmation(true);
    return () => {
      setBackButton(false, null);
      setClosingConfirmation(false);
    };
  }, [open, existingProfile, setBackButton, setClosingConfirmation]);

  if (!open) return null;

  const isPhoneValid = isValidUzPhone(phoneDigits);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    const cleanFirst = firstName.trim();
    const cleanLast = lastName.trim();
    if (cleanFirst.length < 2) {
      setErrorText('Ism kamida 2 ta harfdan iborat bo‘lishi kerak.');
      return;
    }
    if (cleanLast.length < 2) {
      setErrorText('Familiya kamida 2 ta harfdan iborat bo‘lishi kerak.');
      return;
    }
    if (!isPhoneValid) {
      setErrorText('Telefon raqamini to‘liq kiriting (masalan: 90 1234567).');
      return;
    }

    setErrorText('');
    setSubmitting(true);
    hapticImpact('medium');
    try {
      await onSubmit({
        firstName: cleanFirst,
        lastName: cleanLast,
        phone: `+998 ${formatUzPhoneDisplay(phoneDigits)}`,
      });
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-zinc-950/50 backdrop-blur-sm sm:items-center"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="max-h-[92vh] w-full max-w-[430px] overflow-y-auto rounded-t-3xl border border-zinc-200 bg-white shadow-2xl sm:rounded-3xl">
        <div className="relative h-32 w-full overflow-hidden bg-emerald-700">
          <img
            src="/images/register-welcome.jpg"
            alt="Ro‘yxatdan o‘tish"
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/85 via-zinc-950/30 to-transparent" />
          <button
            type="button"
            onClick={onClose}
            className="absolute right-3 top-3 rounded-full bg-white/95 p-1.5 text-zinc-800 shadow"
            aria-label="Yopish"
          >
            <X className="h-4 w-4" />
          </button>
          <div className="absolute bottom-3 left-4 right-4 flex items-center gap-2.5 text-white">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-500">
              <UserPlus className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-sm font-extrabold">
                {existingProfile ? 'Profilni tahrirlash' : 'Ro‘yxatdan o‘tish'}
              </h3>
              <p className="text-[11px] text-zinc-200">
                Mashg‘ulotga yozilish uchun ma’lumotlaringizni kiriting
              </p>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5 p-5 pb-7">
          {errorText && (
            <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{errorText}</span>
            </div>
          )}

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label
                htmlFor="reg-first-name"
                className="mb-1 block text-xs font-bold text-zinc-700"
              >
                Ism
              </label>
              <input
                id="reg-first-name"
                type="text"
                autoFocus
                value={firstName}
                onChange={(e) => {
                  setFirstName(e.target.value);
                  if (errorText) setErrorText('');
                }}
                placeholder="Ismingiz"
                className="h-11 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 text-sm text-zinc-900 outline-none focus:border-emerald-500 focus:bg-white"
              />
            </div>
            <div>
              <label
                htmlFor="reg-last-name"
                className="mb-1 block text-xs font-bold text-zinc-700"
              >
                Familiya
              </label>
              <input
                id="reg-last-name"
                type="text"
                value={lastName}
                onChange={(e) => {
                  setLastName(e.target.value);
                  if (errorText) setErrorText('');
                }}
                placeholder="Familiyangiz"
                className="h-11 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 text-sm text-zinc-900 outline-none focus:border-emerald-500 focus:bg-white"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="reg-phone"
              className="mb-1 flex items-center gap-1.5 text-xs font-bold text-zinc-700"
            >
              <Phone className="h-3.5 w-3.5 text-emerald-600" />
              Telefon raqamingiz
            </label>
            <div className="flex h-11 items-center overflow-hidden rounded-xl border border-zinc-200 bg-zinc-50 focus-within:border-emerald-500 focus-within:bg-white">
              <span className="flex h-full items-center border-r border-zinc-200 bg-zinc-100 px-3 text-sm font-bold text-zinc-700">
                +998
              </span>
              <input
                id="reg-phone"
                type="tel"
                inputMode="numeric"
                value={formatUzPhoneDisplay(phoneDigits)}
                onChange={(e) => {
                  setPhoneDigits(extractUzPhoneDigits(e.target.value));
                  if (errorText) setErrorText('');
                }}
                placeholder="90 1234567"
                className="h-full flex-1 bg-transparent px-3 text-sm font-semibold text-zinc-900 outline-none"
              />
              {isPhoneValid && (
                <CheckCircle2 className="mr-3 h-4 w-4 shrink-0 text-emerald-600" />
              )}
            </div>
            <p className="mt-1 text-[11px] text-zinc-500">
              Namuna: 90 1234567 (9 ta raqam)
            </p>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="flex h-12 w-full items-center justify-center rounded-2xl bg-emerald-600 text-sm font-bold text-white shadow-glow transition active:scale-[0.98] disabled:opacity-50"
          >
            {submitting
              ? 'Saqlanmoqda...'
              : existingProfile
                ? 'Saqlash'
                : 'Ro‘yxatdan o‘tish va kirish'}
          </button>
        </form>
      </div>
    </div>
  );
};
