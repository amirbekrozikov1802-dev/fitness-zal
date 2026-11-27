import React, { useEffect, useRef, useState } from 'react';
import { AlertCircle, CheckCircle2, Phone, Sparkles, X } from 'lucide-react';
import { useTelegram } from '@/hooks/useTelegram';
import {
  extractUzPhoneDigits,
  formatUzPhoneDisplay,
  isValidUzPhone,
} from '@/utils/format';

interface TrialModalProps {
  open: boolean;
  defaultName: string;
  defaultPhone?: string;
  onClose: () => void;
  onSubmit: (payload: {
    fullName: string;
    phone: string;
    preferredGoal: string;
  }) => Promise<void>;
}

const GOALS = [
  'Vazn tashlash',
  'Mushak massasi yig‘ish',
  'CrossFit va chidamlilik',
  'Yoga va sog‘lom umurtqa',
];

export const TrialModal: React.FC<TrialModalProps> = ({
  open,
  defaultName,
  defaultPhone,
  onClose,
  onSubmit,
}) => {
  const { setBackButton, setClosingConfirmation, hapticImpact } = useTelegram();
  const [fullName, setFullName] = useState('');
  const [phoneDigits, setPhoneDigits] = useState('');
  const [preferredGoal, setPreferredGoal] = useState(GOALS[0]);
  const [errorText, setErrorText] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!open) return;
    setFullName(defaultName);
    setPhoneDigits(defaultPhone ? extractUzPhoneDigits(defaultPhone) : '');
    setErrorText('');
    setBackButton(true, () => onCloseRef.current());
    setClosingConfirmation(true);
    return () => {
      setBackButton(false, null);
      setClosingConfirmation(false);
    };
  }, [defaultName, defaultPhone, open, setBackButton, setClosingConfirmation]);

  if (!open) return null;

  const isPhoneValid = isValidUzPhone(phoneDigits);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    if (fullName.trim().length < 2) {
      setErrorText('Ismingizni kiriting.');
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
        fullName: fullName.trim(),
        phone: `+998 ${formatUzPhoneDisplay(phoneDigits)}`,
        preferredGoal,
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
        <div className="relative h-28 w-full overflow-hidden bg-orange-600">
          <img
            src="/images/trial-workout.jpg"
            alt="Bepul sinov mashg‘uloti"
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
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-orange-500">
              <Sparkles className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-sm font-extrabold">
                Bepul sinov mashg‘uloti
              </h3>
              <p className="text-[11px] text-zinc-200">
                1 kunlik to‘liq klub kirishi + murabbiy maslahati
              </p>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3 p-5 pb-7">
          {errorText && (
            <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{errorText}</span>
            </div>
          )}

          <div>
            <label className="mb-1 block text-xs font-bold text-zinc-700">
              Ismingiz
            </label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => {
                setFullName(e.target.value);
                if (errorText) setErrorText('');
              }}
              placeholder="Ism va familiyangiz"
              className="h-11 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 text-sm text-zinc-900 outline-none focus:border-emerald-500 focus:bg-white"
            />
          </div>

          <div>
            <label className="mb-1 flex items-center gap-1.5 text-xs font-bold text-zinc-700">
              <Phone className="h-3.5 w-3.5 text-orange-500" />
              Telefon raqamingiz
            </label>
            <div className="flex h-11 items-center overflow-hidden rounded-xl border border-zinc-200 bg-zinc-50 focus-within:border-emerald-500 focus-within:bg-white">
              <span className="flex h-full items-center border-r border-zinc-200 bg-zinc-100 px-3 text-sm font-bold text-zinc-700">
                +998
              </span>
              <input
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
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-zinc-700">
              Asosiy maqsad
            </label>
            <select
              value={preferredGoal}
              onChange={(e) => setPreferredGoal(e.target.value)}
              className="h-11 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 text-sm text-zinc-900 outline-none focus:border-emerald-500"
            >
              {GOALS.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="mt-2 flex h-12 w-full items-center justify-center rounded-2xl bg-orange-500 text-sm font-bold text-white transition active:scale-[0.98] disabled:opacity-50"
          >
            {submitting ? 'Yuborilmoqda...' : 'Bepul taklifnoma olish'}
          </button>
        </form>
      </div>
    </div>
  );
};
