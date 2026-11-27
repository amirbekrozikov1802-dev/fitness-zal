import React, { useEffect, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Maximize2, RefreshCw, ShieldCheck, Snowflake, X } from 'lucide-react';
import { generateDynamicQrPayload } from '@/utils/membership';
import { useTelegram } from '@/hooks/useTelegram';

interface QrPassCardProps {
  userId: number;
  userName: string;
  qrSeed: string;
  planTitle: string;
  isFrozen: boolean;
  onSimulateCheckIn: () => void;
}

export const QrPassCard: React.FC<QrPassCardProps> = ({
  userId,
  userName,
  qrSeed,
  planTitle,
  isFrozen,
  onSimulateCheckIn,
}) => {
  const { hapticImpact, setBackButton } = useTelegram();
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!isFullscreen) return;
    setBackButton(true, () => setIsFullscreen(false));
    return () => setBackButton(false, null);
  }, [isFullscreen, setBackButton]);

  const { payload, secondsRemaining } = generateDynamicQrPayload(
    userId,
    qrSeed,
    nowMs,
    30,
  );
  const progressRatio = (secondsRemaining / 30) * 100;

  return (
    <>
      <div className="relative overflow-hidden rounded-3xl border border-zinc-200 bg-white p-5 shadow-card">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-600">
              <ShieldCheck className="h-4 w-4" />
              <span>Dinamik Club Pass</span>
            </div>
            <p className="mt-0.5 text-sm font-extrabold text-zinc-900">
              {userName} • {planTitle}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              hapticImpact('light');
              setIsFullscreen(true);
            }}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-zinc-200 bg-zinc-50 text-zinc-700 transition active:scale-95"
            aria-label="QR kodni kattalashtirish"
          >
            <Maximize2 className="h-4 w-4" />
          </button>
        </div>

        <div className="relative mx-auto flex w-fit flex-col items-center rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm">
          <QRCodeSVG
            value={payload}
            size={184}
            level="M"
            bgColor="#ffffff"
            fgColor="#09090b"
          />
          {isFrozen && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 rounded-2xl bg-white/90 backdrop-blur-sm">
              <Snowflake className="h-9 w-9 text-sky-500" />
              <span className="text-xs font-bold uppercase tracking-wider text-sky-700">
                Karta muzlatilgan
              </span>
            </div>
          )}
        </div>

        <div className="mt-4 space-y-2">
          <div className="flex items-center justify-between text-xs text-zinc-500">
            <span className="flex items-center gap-1.5">
              <RefreshCw className="h-3.5 w-3.5 text-emerald-600" />
              Kod yangilanishi:
            </span>
            <span className="font-mono font-bold text-zinc-900">
              {secondsRemaining} soniya
            </span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-100">
            <div
              className="h-full rounded-full bg-emerald-500 transition-all duration-700"
              style={{ width: `${progressRatio}%` }}
            />
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between gap-2 rounded-2xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-[11px] text-zinc-500">
          <span className="truncate font-mono">ID: {userId}</span>
          <button
            type="button"
            onClick={onSimulateCheckIn}
            className="shrink-0 rounded-lg bg-emerald-600 px-2.5 py-1 font-bold text-white transition hover:bg-emerald-700 active:scale-95"
          >
            Turniket testi (+1)
          </button>
        </div>
      </div>

      {isFullscreen && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-white px-6 text-zinc-950">
          <button
            type="button"
            onClick={() => setIsFullscreen(false)}
            className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-zinc-100 text-zinc-900"
            aria-label="Yopish"
          >
            <X className="h-5 w-5" />
          </button>
          <p className="mb-2 text-xs font-bold uppercase tracking-widest text-zinc-500">
            PulseFit Turniket Skaneri
          </p>
          <h3 className="mb-6 text-lg font-extrabold">{userName}</h3>
          <QRCodeSVG
            value={payload}
            size={260}
            level="M"
            bgColor="#ffffff"
            fgColor="#09090b"
          />
          <p className="mt-6 text-xs font-medium text-zinc-500">
            {secondsRemaining} soniyadan keyin avtomatik yangilanadi
          </p>
        </div>
      )}
    </>
  );
};
