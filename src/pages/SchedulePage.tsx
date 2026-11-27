import React, { useMemo, useState } from 'react';
import { Bell, BellOff, Clock, MapPin, Users } from 'lucide-react';
import { DAYS_ORDER, buildWeekDates } from '@/data/mockData';
import { useApp } from '@/context/AppContext';
import { useTelegram } from '@/hooks/useTelegram';
import type { DayKey, WorkoutCategory } from '@/types/models';
import { toLocalDateISO } from '@/utils/format';

const CATEGORIES: WorkoutCategory[] = [
  'Hammasi',
  'CrossFit',
  'Yoga',
  'Boks',
  'Pilates',
  'Cycling',
];

export const SchedulePage: React.FC = () => {
  const { hapticSelection } = useTelegram();
  const {
    workouts,
    scheduleCategoryFilter,
    setScheduleCategoryFilter,
    toggleWorkoutBooking,
    toggleWorkoutReminder,
  } = useApp();

  const weekDates = useMemo(() => buildWeekDates(), []);
  const todayItem = weekDates.find((w) => w.isToday) ?? weekDates[0];
  const [selectedDay, setSelectedDay] = useState<DayKey>(todayItem.day);

  const now = new Date();
  const todayISO = toLocalDateISO(now);
  const currentTimeHM = `${String(now.getHours()).padStart(2, '0')}:${String(
    now.getMinutes(),
  ).padStart(2, '0')}`;

  const filteredWorkouts = useMemo(() => {
    return workouts.filter((w) => {
      const matchDay = w.day === selectedDay;
      const matchCat =
        scheduleCategoryFilter === 'Hammasi' ||
        w.category === scheduleCategoryFilter;
      return matchDay && matchCat;
    });
  }, [scheduleCategoryFilter, selectedDay, workouts]);

  return (
    <div className="space-y-5">
      <div className="relative h-32 overflow-hidden rounded-3xl border border-zinc-200 shadow-card">
        <img
          src="/images/crossfit-class.jpg"
          alt="Guruh mashg‘ulotlari"
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/80 via-zinc-950/25 to-transparent" />
        <div className="absolute bottom-3 left-4 right-4 text-white">
          <h1 className="text-lg font-extrabold">Mashg‘ulotlar jadvali</h1>
          <p className="text-xs text-zinc-200">
            O‘zingizga qulay kun va yo‘nalishni tanlab joy band qiling
          </p>
        </div>
      </div>

      <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
        {DAYS_ORDER.map((day) => {
          const meta = weekDates.find((w) => w.day === day);
          const isSelected = selectedDay === day;
          const dayBooked = workouts.some((w) => w.day === day && w.isUserBooked);

          return (
            <button
              key={day}
              type="button"
              onClick={() => {
                hapticSelection();
                setSelectedDay(day);
              }}
              className={`relative flex min-w-[54px] flex-col items-center rounded-2xl border px-3 py-2.5 transition active:scale-95 ${isSelected
                ? 'border-emerald-600 bg-emerald-600 text-white shadow-glow'
                : 'border-zinc-200 bg-white text-zinc-700 shadow-sm'
                }`}
            >
              <span className="text-[11px] font-semibold uppercase">{day}</span>
              <span className="mt-0.5 text-base font-extrabold">
                {meta?.dayNumber ?? ''}
              </span>
              {meta?.isToday && (
                <span
                  className={`mt-0.5 text-[9px] font-bold uppercase ${isSelected ? 'text-emerald-100' : 'text-emerald-600'
                    }`}
                >
                  Bugun
                </span>
              )}
              {dayBooked && !isSelected && (
                <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-orange-500" />
              )}
            </button>
          );
        })}
      </div>

      <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
        {CATEGORIES.map((category) => {
          const active = scheduleCategoryFilter === category;
          return (
            <button
              key={category}
              type="button"
              onClick={() => {
                hapticSelection();
                setScheduleCategoryFilter(category);
              }}
              className={`shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition active:scale-95 ${active
                ? 'border-emerald-600 bg-emerald-50 text-emerald-700'
                : 'border-zinc-200 bg-white text-zinc-600'
                }`}
            >
              {category}
            </button>
          );
        })}
      </div>

      <div className="space-y-3">
        {filteredWorkouts.length === 0 ? (
          <div className="rounded-3xl border border-zinc-200 bg-white p-8 text-center shadow-card">
            <p className="text-sm font-bold text-zinc-900">
              Bu kunda tanlangan yo‘nalish bo‘yicha dars yo‘q
            </p>
            <p className="mt-1 text-xs text-zinc-500">
              Barcha yo‘nalishlarni ko‘rish uchun filtrni «Hammasi»ga o‘zgartiring.
            </p>
            {scheduleCategoryFilter !== 'Hammasi' && (
              <button
                type="button"
                onClick={() => setScheduleCategoryFilter('Hammasi')}
                className="mt-3 rounded-xl bg-emerald-50 px-3.5 py-2 text-xs font-bold text-emerald-700"
              >
                Barcha mashg‘ulotlarni ko‘rsatish
              </button>
            )}
          </div>
        ) : (
          filteredWorkouts.map((item) => {
            const spotsLeft = Math.max(0, item.totalSpots - item.bookedSpots);
            const isFull = spotsLeft === 0;
            const fillRatio = Math.min(
              100,
              Math.round((item.bookedSpots / item.totalSpots) * 100),
            );
            const isPastToday =
              item.dateISO < todayISO ||
              (item.dateISO === todayISO && item.startTime < currentTimeHM);

            return (
              <article
                key={item.id}
                className={`rounded-3xl border p-4 shadow-card transition ${item.isUserBooked
                  ? 'border-emerald-500 bg-emerald-50/40'
                  : 'border-zinc-200 bg-white'
                  }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="rounded-lg bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                        {item.category}
                      </span>
                      <span className="rounded-lg bg-zinc-100 px-2 py-0.5 text-[10px] font-semibold text-zinc-600">
                        {item.level}
                      </span>
                      {item.isUserBooked && (
                        <span className="rounded-lg bg-emerald-600 px-2 py-0.5 text-[10px] font-bold text-white">
                          Band qilingan
                        </span>
                      )}
                    </div>
                    <h3 className="mt-2 text-base font-extrabold text-zinc-900">
                      {item.title}
                    </h3>
                    <p className="mt-0.5 text-xs text-zinc-500">
                      Murabbiy:{' '}
                      <span className="font-semibold text-zinc-800">
                        {item.trainerName}
                      </span>
                    </p>
                  </div>

                  <div className="text-right">
                    <div className="flex items-center justify-end gap-1 text-sm font-extrabold text-zinc-900">
                      <Clock className="h-3.5 w-3.5 text-emerald-600" />
                      <span>{item.startTime}</span>
                    </div>
                    <p className="text-[11px] text-zinc-500">
                      {item.durationMinutes} daqiqa
                    </p>
                  </div>
                </div>

                <p className="mt-2 text-xs leading-relaxed text-zinc-600">
                  {item.description}
                </p>

                <div className="mt-3 flex items-center justify-between text-[11px] text-zinc-500">
                  <span className="flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5 text-zinc-400" />
                    {item.room}
                  </span>
                  <span
                    className={`flex items-center gap-1 font-bold ${isFull
                      ? 'text-rose-600'
                      : spotsLeft <= 3
                        ? 'text-orange-600'
                        : 'text-zinc-700'
                      }`}
                  >
                    <Users className="h-3.5 w-3.5" />
                    {isFull
                      ? 'Joy qolmadi'
                      : `${item.totalSpots} ta joydan ${spotsLeft} tasi qoldi`}
                  </span>
                </div>

                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-zinc-100">
                  <div
                    className={`h-full rounded-full transition-all ${isFull
                      ? 'bg-rose-500'
                      : spotsLeft <= 3
                        ? 'bg-orange-500'
                        : 'bg-emerald-500'
                      }`}
                    style={{ width: `${fillRatio}%` }}
                  />
                </div>

                <div className="mt-3.5 flex items-center justify-between gap-2">
                  {item.isUserBooked && (
                    <button
                      type="button"
                      onClick={() => toggleWorkoutReminder(item.id)}
                      className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3 text-xs font-semibold text-zinc-700 transition active:scale-95"
                    >
                      {item.reminderEnabled ? (
                        <>
                          <Bell className="h-3.5 w-3.5 text-emerald-600" />
                          <span>1 soat oldin eslatma</span>
                        </>
                      ) : (
                        <>
                          <BellOff className="h-3.5 w-3.5 text-zinc-400" />
                          <span>Eslatma o‘chiq</span>
                        </>
                      )}
                    </button>
                  )}

                  <button
                    type="button"
                    disabled={isPastToday || (!item.isUserBooked && isFull)}
                    onClick={() => toggleWorkoutBooking(item.id)}
                    className={`ml-auto flex h-10 flex-1 items-center justify-center rounded-xl px-4 text-xs font-bold transition active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45 ${item.isUserBooked
                      ? 'border border-rose-200 bg-rose-50 text-rose-700'
                      : 'bg-emerald-600 text-white shadow-glow'
                      }`}
                  >
                    {isPastToday
                      ? 'Vaqt o‘tib ketgan'
                      : item.isUserBooked
                        ? 'Bekor qilish'
                        : isFull
                          ? 'Guruh to‘lgan'
                          : 'Yozilish'}
                  </button>
                </div>
              </article>
            );
          })
        )}
      </div>
    </div>
  );
};
