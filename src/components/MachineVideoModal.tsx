import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Pause,
  Play,
  QrCode,
  RotateCcw,
  X,
} from 'lucide-react';
import type { MachineGuide } from '@/types/models';
import { useTelegram } from '@/hooks/useTelegram';

interface MachineVideoModalProps {
  machine: MachineGuide | null;
  onClose: () => void;
}

export const MachineVideoModal: React.FC<MachineVideoModalProps> = ({
  machine,
  onClose,
}) => {
  const { setBackButton, hapticImpact } = useTelegram();
  const [secondsLeft, setSecondsLeft] = useState(15);
  const [isPlaying, setIsPlaying] = useState(true);

  useEffect(() => {
    if (!machine) return;
    setSecondsLeft(machine.durationSec);
    setIsPlaying(true);
    setBackButton(true, onClose);
    return () => setBackButton(false, null);
  }, [machine, onClose, setBackButton]);

  useEffect(() => {
    if (!machine || !isPlaying) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          return machine.durationSec;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [isPlaying, machine]);

  if (!machine) return null;

  const progress = Math.round(
    ((machine.durationSec - secondsLeft) / machine.durationSec) * 100,
  );

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-zinc-950/50 backdrop-blur-sm sm:items-center">
      <div className="max-h-[92vh] w-full max-w-[430px] overflow-y-auto rounded-t-3xl border border-zinc-200 bg-white p-5 pb-8 shadow-2xl sm:rounded-3xl">
        <div className="mb-3 flex items-start justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
              <QrCode className="h-3 w-3" />
              {machine.qrCode}
            </span>
            <h3 className="mt-1 text-base font-extrabold text-zinc-900">
              {machine.name}
            </h3>
            <p className="text-xs text-zinc-500">
              {machine.muscleGroup} • {machine.zone}
            </p>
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

        {/* 15 soniyalik interaktiv texnika video-qo'llanma pleyeri */}
        <div className="relative overflow-hidden rounded-2xl border border-zinc-200 bg-gradient-to-br from-zinc-900 to-zinc-800 p-5 text-white">
          <div className="flex items-center justify-between text-[11px] text-zinc-300">
            <span className="rounded-md bg-white/10 px-2 py-0.5 font-semibold">
              15s Video-texnika
            </span>
            <span className="font-mono font-bold text-lime-400">
              00:{String(secondsLeft).padStart(2, '0')}
            </span>
          </div>

          <div className="my-5 flex flex-col items-center justify-center">
            <div
              className={`flex h-24 w-24 items-center justify-center rounded-full border-2 border-lime-400/50 bg-lime-400/10 ${
                isPlaying ? 'animate-machine' : ''
              }`}
            >
              <svg
                viewBox="0 0 64 64"
                className="h-14 w-14 text-lime-400"
                fill="none"
                stroke="currentColor"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                {machine.motionType === 'press' && (
                  <>
                    <circle cx="32" cy="14" r="5" />
                    <path d="M14 34h36M22 24l10 10 10-10M32 34v18" />
                  </>
                )}
                {machine.motionType === 'pull' && (
                  <>
                    <circle cx="32" cy="18" r="5" />
                    <path d="M12 12h40M20 12l6 16M44 12l-6 16M32 23v24" />
                  </>
                )}
                {machine.motionType === 'squat' && (
                  <>
                    <circle cx="32" cy="14" r="5" />
                    <path d="M32 20v14l-10 8v10M32 34l10 8v10" />
                  </>
                )}
                {machine.motionType === 'cardio' && (
                  <>
                    <circle cx="24" cy="18" r="5" />
                    <path d="M14 44h36M24 24l8 12 14-4M20 38l10-6" />
                  </>
                )}
              </svg>
            </div>
            <p className="mt-3 text-xs font-medium text-zinc-200">
              {isPlaying
                ? 'Sekin tushiring (2s) • Kuch bilan ko‘taring (1s)'
                : 'Pauzada'}
            </p>
          </div>

          <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/15">
            <div
              className="h-full rounded-full bg-lime-400 transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>

          <div className="mt-3 flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => {
                hapticImpact('light');
                setIsPlaying((p) => !p);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3.5 py-1.5 text-xs font-bold text-zinc-900"
            >
              {isPlaying ? (
                <>
                  <Pause className="h-3.5 w-3.5" />
                  Pauza
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5" />
                  Davom etish
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => {
                hapticImpact('light');
                setSecondsLeft(machine.durationSec);
                setIsPlaying(true);
              }}
              className="inline-flex items-center gap-1 rounded-xl bg-white/15 px-3 py-1.5 text-xs font-semibold text-white"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Qaytadan
            </button>
          </div>
        </div>

        {/* Bosqichma-bosqich texnika */}
        <div className="mt-4 space-y-2">
          <p className="text-xs font-bold text-zinc-900">
            To‘g‘ri bajarish texnikasi:
          </p>
          {machine.steps.map((step, idx) => (
            <div
              key={step}
              className="flex items-start gap-2.5 rounded-2xl border border-zinc-200 bg-zinc-50 p-3 text-xs text-zinc-700"
            >
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-[11px] font-bold text-white">
                {idx + 1}
              </span>
              <span>{step}</span>
            </div>
          ))}
        </div>

        <div className="mt-3 flex items-start gap-2 rounded-2xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
          <span>
            <b>Xavfsizlik:</b> {machine.safetyTip}
          </span>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="mt-4 flex h-11 w-full items-center justify-center gap-1.5 rounded-2xl bg-emerald-600 text-xs font-bold text-white"
        >
          <CheckCircle2 className="h-4 w-4" />
          Tushunarli, mashqni boshlayman
        </button>
      </div>
    </div>
  );
};
