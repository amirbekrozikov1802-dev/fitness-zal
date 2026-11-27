import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Award,
  CheckCircle2,
  Clock,
  Phone,
  Star,
  X,
} from 'lucide-react';
import type { Trainer } from '@/types/models';
import {
  extractUzPhoneDigits,
  formatUzPhoneDisplay,
  formatUzs,
  isValidUzPhone,
} from '@/utils/format';
import { useTelegram } from '@/hooks/useTelegram';

interface TrainerModalProps {
  trainer: Trainer | null;
  defaultPhone?: string;
  onClose: () => void;
  onSubmit: (
    trainer: Trainer,
    payload: { preferredDay: string; preferredTime: string; goal: string; phone: string },
  ) => Promise<void>;
}

const WEEK_DAYS = [
  'Dushanba',
  'Seshanba',
  'Chorshanba',
  'Payshanba',
  'Juma',
  'Shanba',
];

export const TrainerModal: React.FC<TrainerModalProps> = ({
  trainer,
  defaultPhone,
  onClose,
  onSubmit,
}) => {
  const { setBackButton, setClosingConfirmation, hapticImpact } = useTelegram();
  const [preferredDay, setPreferredDay] = useState(WEEK_DAYS[0]);
  const [preferredTime, setPreferredTime] = useState('');
  const [goal, setGoal] = useState('Vazn tashlash va tonus');
  const [phoneDigits, setPhoneDigits] = useState('');
  const [errorText, setErrorText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!trainer) return;
    setPreferredTime(trainer.availableTimes[0] || '18:00');
    setPhoneDigits(defaultPhone ? extractUzPhoneDigits(defaultPhone) : '');
    setErrorText('');
    setBackButton(true, () => onCloseRef.current());
    setClosingConfirmation(true);
    return () => {
      setBackButton(false, null);
      setClosingConfirmation(false);
    };
  }, [defaultPhone, setBackButton, setClosingConfirmation, trainer]);

  if (!trainer) return null;

  const isPhoneValid = isValidUzPhone(phoneDigits);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    if (!isPhoneValid) {
      setErrorText('Telefon raqamini to‘liq kiriting (masalan: 90 1234567).');
      return;
    }

    setErrorText('');
    setIsSubmitting(true);
    hapticImpact('medium');
    try {
      await onSubmit(trainer, {
        preferredDay,
        preferredTime,
        goal: goal.trim() || 'Shaxsiy dastur',
        phone: `+998 ${formatUzPhoneDisplay(phoneDigits)}`,
      });
      onClose();
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-zinc-950/50 backdrop-blur-sm sm:items-center"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="max-h-[92vh] w-full max-w-[430px] overflow-y-auto rounded-t-3xl border border-zinc-200 bg-white p-5 pb-8 shadow-2xl sm:rounded-3xl">
        <div className="mb-4 flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              className={`flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br ${trainer.accentClass} text-lg font-extrabold text-white`}
            >
              {trainer.initials}
            </div>
            <div>
              <h3 className="text-lg font-bold text-zinc-900">{trainer.name}</h3>
              <p className="text-xs font-semibold text-emerald-600">
                {trainer.specialty}
              </p>
              <div className="mt-1 flex items-center gap-2 text-xs text-zinc-500">
                <span className="flex items-center gap-1 font-semibold text-amber-500">
                  <Star className="h-3.5 w-3.5 fill-amber-400" />
                  {trainer.rating.toFixed(1)}
                </span>
                <span>• {trainer.experienceYears} yil tajriba</span>
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-zinc-100 p-2 text-zinc-500 hover:text-zinc-900"
            aria-label="Yopish"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <p className="text-xs leading-relaxed text-zinc-600">{trainer.bio}</p>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {trainer.certifications.map((cert) => (
            <span
              key={cert}
              className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1 text-[11px] font-medium text-zinc-700"
            >
              <Award className="h-3 w-3 text-emerald-600" />
              {cert}
            </span>
          ))}
        </div>

        <div className="mt-4 flex items-center justify-between rounded-2xl border border-zinc-200 bg-zinc-50 px-3.5 py-2.5 text-xs">
          <span className="text-zinc-500">1 ta shaxsiy mashg‘ulot narxi</span>
          <span className="font-bold text-zinc-900">
            {formatUzs(trainer.pricePerSession)}
          </span>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3">
          {errorText && (
            <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{errorText}</span>
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-zinc-700">
              Qulay kun
            </label>
            <select
              value={preferredDay}
              onChange={(e) => setPreferredDay(e.target.value)}
              className="h-11 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 text-sm text-zinc-900 outline-none focus:border-emerald-500"
            >
              {WEEK_DAYS.map((day) => (
                <option key={day} value={day}>
                  {day}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-zinc-700">
              <Clock className="h-3.5 w-3.5 text-emerald-600" />
              Bo‘sh vaqtlardan birini tanlang
            </label>
            <div className="grid grid-cols-4 gap-2">
              {trainer.availableTimes.map((time) => (
                <button
                  key={time}
                  type="button"
                  onClick={() => {
                    hapticImpact('light');
                    setPreferredTime(time);
                  }}
                  className={`h-10 rounded-xl border text-xs font-semibold transition ${
                    preferredTime === time
                      ? 'border-emerald-600 bg-emerald-50 text-emerald-700'
                      : 'border-zinc-200 bg-white text-zinc-700'
                  }`}
                >
                  {time}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-zinc-700">
              Maqsadingiz
            </label>
            <input
              type="text"
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              className="h-11 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 text-sm text-zinc-900 outline-none focus:border-emerald-500 focus:bg-white"
            />
          </div>

          <div>
            <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-zinc-700">
              <Phone className="h-3.5 w-3.5 text-emerald-600" />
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

          <button
            type="submit"
            disabled={isSubmitting}
            className="mt-2 flex h-12 w-full items-center justify-center rounded-2xl bg-emerald-600 text-sm font-bold text-white shadow-glow transition active:scale-[0.98] disabled:opacity-50"
          >
            {isSubmitting ? 'Yuborilmoqda...' : 'Shaxsiy mashg‘ulotga yozilish'}
          </button>
        </form>
      </div>
    </div>
  );
};
