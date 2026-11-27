import React, { useMemo, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import {
  Activity,
  ArrowRight,
  Droplets,
  Dumbbell,
  Play,
  Plus,
  QrCode,
  Scale,
  ScanLine,
  Utensils,
} from 'lucide-react';
import { MACHINE_GUIDES } from '@/data/mockData';
import { useApp } from '@/context/AppContext';
import { useTelegram } from '@/hooks/useTelegram';
import { BMI_LIMITS, calculateBmi } from '@/utils/bmi';
import { calculateNutritionPlan, type ActivityLevel } from '@/utils/nutrition';
import type { FitnessGoal, MachineGuide } from '@/types/models';
import { MachineVideoModal } from '@/components/MachineVideoModal';
import { ProgressChart } from '@/components/ProgressChart';
import { formatShortDateUz } from '@/utils/format';

type CoachSubTab = 'nutrition' | 'qr' | 'tracker';

const EXERCISE_OPTIONS = [
  'Bench Press (Shtanga jim)',
  'Squat (O‘tirib-turish)',
  'Deadlift (Stanovaya)',
  'Lat Pulldown (Blok tortish)',
];

export const CoachPage: React.FC = () => {
  const { hapticImpact, hapticSelection } = useTelegram();
  const {
    waterConsumedGlasses,
    addWaterGlass,
    exerciseLogs,
    addExerciseLog,
    setScheduleCategoryFilter,
    setActiveTab,
    showToast,
  } = useApp();

  const [subTab, setSubTab] = useState<CoachSubTab>('nutrition');

  // BMI + KBJU state
  const [heightCm, setHeightCm] = useState(176);
  const [weightKg, setWeightKg] = useState(74);
  const [goal, setGoal] = useState<FitnessGoal>('lose');
  const [activity, setActivity] = useState<ActivityLevel>('moderate');

  // QR Video guide state
  const [activeMachine, setActiveMachine] = useState<MachineGuide | null>(null);
  const [qrInput, setQrInput] = useState('');
  const [isScanning, setIsScanning] = useState(false);

  // Workout Tracker state
  const [selectedExercise, setSelectedExercise] = useState(EXERCISE_OPTIONS[0]);
  const [logWeight, setLogWeight] = useState(77.5);
  const [logReps, setLogReps] = useState(8);
  const [logSets, setLogSets] = useState(4);

  const bmi = useMemo(() => calculateBmi(heightCm, weightKg), [heightCm, weightKg]);
  const nutrition = useMemo(
    () => calculateNutritionPlan({ heightCm, weightKg, goal, activity }),
    [activity, goal, heightCm, weightKg],
  );

  const filteredLogs = useMemo(
    () => exerciseLogs.filter((l) => l.exerciseName === selectedExercise),
    [exerciseLogs, selectedExercise],
  );

  const handleSimulateQrScan = (targetMachine: MachineGuide) => {
    hapticImpact('medium');
    setIsScanning(true);
    window.setTimeout(() => {
      setIsScanning(false);
      setActiveMachine(targetMachine);
    }, 450);
  };

  const handleManualQrOpen = () => {
    const found =
      MACHINE_GUIDES.find(
        (m) => m.qrCode.toLowerCase() === qrInput.trim().toLowerCase(),
      ) ?? MACHINE_GUIDES[0];
    setActiveMachine(found);
  };

  const handleAddLog = (e: React.FormEvent) => {
    e.preventDefault();
    addExerciseLog({
      exerciseName: selectedExercise,
      weightKg: Number(logWeight),
      reps: Number(logReps),
      sets: Number(logSets),
    });
  };

  return (
    <div className="space-y-5">
      <div className="relative h-32 overflow-hidden rounded-3xl border border-zinc-200 shadow-card">
        <img
          src="/images/coach-nutrition.jpg"
          alt="Aqlli trening va ovqatlanish"
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/80 via-zinc-950/25 to-transparent" />
        <div className="absolute bottom-3 left-4 right-4 text-white">
          <h1 className="text-lg font-extrabold">
            Aqlli Trening va Ovqatlanish
          </h1>
          <p className="text-xs text-zinc-200">
            KBJU & suv me’yori, trenajyor QR video-qo‘llanmasi va mashq kundaligi
          </p>
        </div>
      </div>

      {/* Sub-tablar */}
      <div className="grid grid-cols-3 gap-1.5 rounded-2xl border border-zinc-200 bg-zinc-100 p-1">
        {(
          [
            { id: 'nutrition', label: 'KBJU & Suv' },
            { id: 'qr', label: 'Trenajyor QR' },
            { id: 'tracker', label: 'Kundalik' },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => {
              hapticSelection();
              setSubTab(tab.id);
            }}
            className={`rounded-xl py-2 text-xs font-bold transition ${
              subTab === tab.id
                ? 'bg-white text-emerald-700 shadow-sm'
                : 'text-zinc-600'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* 1. BMI + Suv va KBJU Kalkulyator */}
      {subTab === 'nutrition' && (
        <div className="space-y-4">
          <section className="rounded-3xl border border-zinc-200 bg-white p-4 shadow-card">
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Scale className="h-5 w-5 text-emerald-600" />
                <h2 className="text-sm font-extrabold text-zinc-900">
                  Tana parametrlari & BMI
                </h2>
              </div>
              <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700">
                BMI: {bmi.bmi} ({bmi.category})
              </span>
            </div>

            <div className="space-y-3">
              <div>
                <div className="mb-1 flex justify-between text-xs">
                  <span className="text-zinc-500">Bo‘y</span>
                  <span className="font-bold text-zinc-900">{heightCm} sm</span>
                </div>
                <input
                  type="range"
                  min={BMI_LIMITS.minHeightCm}
                  max={BMI_LIMITS.maxHeightCm}
                  value={heightCm}
                  onChange={(e) => setHeightCm(Number(e.target.value))}
                  className="fit-slider w-full"
                />
              </div>

              <div>
                <div className="mb-1 flex justify-between text-xs">
                  <span className="text-zinc-500">Vazn</span>
                  <span className="font-bold text-zinc-900">{weightKg} kg</span>
                </div>
                <input
                  type="range"
                  min={BMI_LIMITS.minWeightKg}
                  max={BMI_LIMITS.maxWeightKg}
                  value={weightKg}
                  onChange={(e) => setWeightKg(Number(e.target.value))}
                  className="fit-slider w-full"
                />
              </div>

              <div className="grid grid-cols-3 gap-1.5 pt-1">
                {(
                  [
                    { id: 'lose', label: 'Vazn tashlash' },
                    { id: 'maintain', label: 'Saqlash' },
                    { id: 'gain', label: 'Mushak yig‘ish' },
                  ] as const
                ).map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => {
                      hapticSelection();
                      setGoal(g.id);
                    }}
                    className={`rounded-xl border py-2 text-[11px] font-bold transition ${
                      goal === g.id
                        ? 'border-emerald-600 bg-emerald-50 text-emerald-700'
                        : 'border-zinc-200 bg-zinc-50 text-zinc-600'
                    }`}
                  >
                    {g.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="text-zinc-500">Haftalik faollik:</span>
                <select
                  value={activity}
                  onChange={(e) => setActivity(e.target.value as ActivityLevel)}
                  className="rounded-xl border border-zinc-200 bg-zinc-50 px-2.5 py-1.5 text-xs font-semibold text-zinc-800 outline-none"
                >
                  <option value="light">Yengil (1–2 kun)</option>
                  <option value="moderate">O‘rtacha (3–4 kun)</option>
                  <option value="high">Yuqori (5–6 kun)</option>
                </select>
              </div>
            </div>
          </section>

          {/* KBJU Natija */}
          <section className="rounded-3xl border border-zinc-200 bg-white p-4 shadow-card">
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Utensils className="h-4 w-4 text-emerald-600" />
                <h2 className="text-sm font-extrabold text-zinc-900">
                  Kunlik KBJU me’yori
                </h2>
              </div>
              <span className="text-sm font-extrabold text-emerald-600">
                {nutrition.calories} kkal
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-2.5">
                <p className="text-base font-extrabold text-emerald-800">
                  {nutrition.proteinGrams}g
                </p>
                <p className="text-[11px] font-semibold text-emerald-700">Oqsil</p>
              </div>
              <div className="rounded-2xl border border-amber-200 bg-amber-50 p-2.5">
                <p className="text-base font-extrabold text-amber-800">
                  {nutrition.fatGrams}g
                </p>
                <p className="text-[11px] font-semibold text-amber-700">Yog‘</p>
              </div>
              <div className="rounded-2xl border border-sky-200 bg-sky-50 p-2.5">
                <p className="text-base font-extrabold text-sky-800">
                  {nutrition.carbsGrams}g
                </p>
                <p className="text-[11px] font-semibold text-sky-700">Uglevod</p>
              </div>
            </div>

            <div className="mt-3 flex items-center justify-between rounded-2xl bg-zinc-50 px-3 py-2 text-xs text-zinc-600">
              <span className="flex items-center gap-1.5">
                <Activity className="h-3.5 w-3.5 text-emerald-600" />
                Tavsiya: <b>{bmi.recommendedCategory}</b>
              </span>
              <button
                type="button"
                onClick={() => {
                  setScheduleCategoryFilter(bmi.recommendedCategory);
                  setActiveTab('schedule');
                }}
                className="inline-flex items-center gap-1 font-bold text-emerald-600"
              >
                Jadval <ArrowRight className="h-3 w-3" />
              </button>
            </div>
          </section>

          {/* Suv Tracker */}
          <section className="rounded-3xl border border-sky-200 bg-gradient-to-br from-sky-50 to-white p-4 shadow-card">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-500 text-white">
                  <Droplets className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-sm font-extrabold text-zinc-900">
                    Kunlik Suv Balansi
                  </h2>
                  <p className="text-[11px] text-zinc-600">
                    Tavsiya: {nutrition.waterLiters} litr ({nutrition.waterGlasses}{' '}
                    stakan)
                  </p>
                </div>
              </div>
              <span className="text-sm font-extrabold text-sky-700">
                {(waterConsumedGlasses * 0.25).toFixed(2)} L
              </span>
            </div>

            <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-sky-100">
              <div
                className="h-full rounded-full bg-sky-500 transition-all"
                style={{
                  width: `${Math.min(
                    100,
                    Math.round((waterConsumedGlasses / nutrition.waterGlasses) * 100),
                  )}%`,
                }}
              />
            </div>

            <div className="mt-3 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => addWaterGlass(-1)}
                className="rounded-xl border border-sky-200 bg-white px-3 py-2 text-xs font-bold text-sky-700"
              >
                −250 ml
              </button>
              <span className="text-xs font-bold text-zinc-700">
                {waterConsumedGlasses} / {nutrition.waterGlasses} stakan
              </span>
              <button
                type="button"
                onClick={() => addWaterGlass(1)}
                className="rounded-xl bg-sky-600 px-3.5 py-2 text-xs font-bold text-white"
              >
                +250 ml suv ichdim
              </button>
            </div>
          </section>
        </div>
      )}

      {/* 2. Trenajyorlar Video-qo'llanmasi (QR Skaner) */}
      {subTab === 'qr' && (
        <div className="space-y-4">
          <section className="rounded-3xl border border-zinc-200 bg-white p-4 shadow-card">
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 text-white">
                <ScanLine className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-sm font-extrabold text-zinc-900">
                  Trenajyor QR-skaneri
                </h2>
                <p className="text-xs text-zinc-500">
                  Trenajyordagi QR-kodni skanerlang — 15 soniyalik texnika videosi
                  ochiladi
                </p>
              </div>
            </div>

            <div className="mt-3 flex gap-2">
              <input
                type="text"
                value={qrInput}
                onChange={(e) => setQrInput(e.target.value)}
                placeholder="Kod: PULSEFIT-EQ-CHEST01"
                className="h-10 flex-1 rounded-xl border border-zinc-200 bg-zinc-50 px-3 text-xs text-zinc-900 outline-none focus:border-emerald-500"
              />
              <button
                type="button"
                onClick={handleManualQrOpen}
                className="rounded-xl bg-zinc-900 px-3.5 text-xs font-bold text-white"
              >
                Ochish
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                showToast('Kamera skaneri simulyatsiyasi ishga tushdi...', 'info');
                handleSimulateQrScan(MACHINE_GUIDES[0]);
              }}
              className="mt-2.5 flex h-11 w-full items-center justify-center gap-2 rounded-2xl bg-emerald-600 text-xs font-bold text-white shadow-glow active:scale-[0.98]"
            >
              <QrCode className="h-4 w-4" />
              <span>
                {isScanning
                  ? 'QR kod o‘qilmoqda...'
                  : 'QR kodni skanerlash (Demo kamera)'}
              </span>
            </button>
          </section>

          <section className="space-y-2.5">
            <h3 className="text-sm font-extrabold text-zinc-900">
              Zal trenajyorlari katalogi
            </h3>
            {MACHINE_GUIDES.map((machine) => (
              <button
                key={machine.id}
                type="button"
                onClick={() => handleSimulateQrScan(machine)}
                className="flex w-full items-center justify-between gap-3 rounded-2xl border border-zinc-200 bg-white p-3.5 text-left shadow-sm transition hover:border-emerald-400 active:scale-[0.99]"
              >
                <div className="flex items-center gap-3">
                  <div className="rounded-xl border border-zinc-200 bg-white p-1.5">
                    <QRCodeSVG value={machine.qrCode} size={42} />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-zinc-900">
                      {machine.name}
                    </p>
                    <p className="text-xs text-zinc-500">
                      {machine.muscleGroup} • {machine.zone}
                    </p>
                  </div>
                </div>
                <span className="inline-flex shrink-0 items-center gap-1 rounded-xl bg-emerald-50 px-2.5 py-1.5 text-[11px] font-bold text-emerald-700">
                  <Play className="h-3 w-3 fill-emerald-700" />
                  15s
                </span>
              </button>
            ))}
          </section>
        </div>
      )}

      {/* 3. Shaxsiy Mashg'ulot Kundaligi (Workout Tracker) */}
      {subTab === 'tracker' && (
        <div className="space-y-4">
          <section className="rounded-3xl border border-zinc-200 bg-white p-4 shadow-card">
            <div className="mb-3 flex items-center gap-2">
              <Dumbbell className="h-4 w-4 text-emerald-600" />
              <h2 className="text-sm font-extrabold text-zinc-900">
                Yangi natija qo‘shish
              </h2>
            </div>

            <form onSubmit={handleAddLog} className="space-y-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-zinc-600">
                  Mashq nomi
                </label>
                <select
                  value={selectedExercise}
                  onChange={(e) => setSelectedExercise(e.target.value)}
                  className="h-10 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-3 text-xs font-bold text-zinc-900 outline-none"
                >
                  {EXERCISE_OPTIONS.map((ex) => (
                    <option key={ex} value={ex}>
                      {ex}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-zinc-500">
                    Vazn (kg)
                  </label>
                  <input
                    type="number"
                    step="2.5"
                    min="0"
                    max="400"
                    value={logWeight}
                    onChange={(e) => setLogWeight(Number(e.target.value))}
                    className="h-10 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-2.5 text-sm font-bold text-zinc-900 outline-none"
                    required
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-zinc-500">
                    Takror (marta)
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="100"
                    value={logReps}
                    onChange={(e) => setLogReps(Number(e.target.value))}
                    className="h-10 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-2.5 text-sm font-bold text-zinc-900 outline-none"
                    required
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-zinc-500">
                    Yondashuv
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="20"
                    value={logSets}
                    onChange={(e) => setLogSets(Number(e.target.value))}
                    className="h-10 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-2.5 text-sm font-bold text-zinc-900 outline-none"
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                className="flex h-10 w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-600 text-xs font-bold text-white shadow-glow active:scale-[0.98]"
              >
                <Plus className="h-4 w-4" />
                Natijani saqlash
              </button>
            </form>
          </section>

          <ProgressChart entries={filteredLogs} />

          <section className="rounded-3xl border border-zinc-200 bg-white p-4 shadow-card">
            <h3 className="mb-2.5 text-xs font-extrabold uppercase tracking-wider text-zinc-500">
              {selectedExercise} tarixi
            </h3>
            <div className="divide-y divide-zinc-100">
              {[...filteredLogs].reverse().map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between py-2 text-xs"
                >
                  <span className="font-semibold text-zinc-500">
                    {formatShortDateUz(item.dateISO)}
                  </span>
                  <span className="font-extrabold text-zinc-900">
                    {item.weightKg} kg • {item.sets} × {item.reps}
                  </span>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      <MachineVideoModal
        machine={activeMachine}
        onClose={() => setActiveMachine(null)}
      />
    </div>
  );
};
