import type {
  BarMenuItem,
  DayKey,
  ExerciseLogEntry,
  FaqItem,
  LeaderboardEntry,
  LockerState,
  MachineGuide,
  ReferralInfo,
  StreakState,
  SubscriptionPlan,
  Trainer,
  TransformationStory,
  UserMembership,
  VisitRecord,
  WorkoutClass,
} from '@/types/models';
import { addDaysISO, toLocalDateISO } from '@/utils/format';

export const SUBSCRIPTION_PLANS: SubscriptionPlan[] = [
  {
    id: 'start-1m',
    title: 'Start',
    subtitle: '1 oylik standart kirish',
    durationMonths: 1,
    durationDays: 30,
    price: 450_000,
    formattedPrice: "450 000 so'm",
    freezeDaysAllowed: 7,
    features: [
      '06:00 – 23:00 barcha trenajyor zallari',
      'Haftasiga 2 ta guruh mashg‘uloti',
      '7 kungacha bepul muzlatish',
      'Dinamik QR-karta + elektron shkafcha',
    ],
  },
  {
    id: 'pro-3m',
    title: 'Pro',
    subtitle: '3 oylik natija dasturi',
    durationMonths: 3,
    durationDays: 90,
    price: 1_150_000,
    formattedPrice: "1 150 000 so'm",
    isPopular: true,
    badge: 'Eng ommabop',
    freezeDaysAllowed: 14,
    features: [
      'Cheklovsiz guruh mashg‘ulotlari',
      'Sauna va tiklanish zonasi',
      '14 kungacha bepul muzlatish',
      '1 ta bepul shaxsiy murabbiy diagnostikasi',
    ],
  },
  {
    id: 'vip-12m',
    title: 'VIP',
    subtitle: '12 oylik premium klub a’zoligi',
    durationMonths: 12,
    durationDays: 365,
    price: 3_900_000,
    formattedPrice: "3 900 000 so'm",
    badge: 'Maksimal foyda',
    freezeDaysAllowed: 30,
    features: [
      'Barcha klub zonalariga 24/7 VIP kirish',
      'Shaxsiy shkafcha va sochiq xizmati',
      '30 kungacha moslashuvchan muzlatish',
      'Har oyda 2 ta InBody tana tahlili',
    ],
  },
];

export const TRAINERS: Trainer[] = [
  {
    id: 'tr-1',
    name: 'Jasur Karimov',
    specialty: 'CrossFit & Kuch tayyorgarligi',
    experienceYears: 7,
    rating: 4.9,
    reviewsCount: 128,
    bio: 'CrossFit Level 2 sertifikatlangan murabbiy. Funktsional kuch, metabolik konditsiya va xavfsiz texnika bo‘yicha mutaxassis.',
    certifications: ['CrossFit L2', 'NSCA-CPT', 'Sport ovqatlanishi'],
    initials: 'JK',
    accentClass: 'from-emerald-500 to-lime-500',
    pricePerSession: 160_000,
    availableTimes: ['08:00', '10:30', '18:00', '19:30'],
  },
  {
    id: 'tr-2',
    name: 'Madina Tursunova',
    specialty: 'Yoga & Pilates',
    experienceYears: 6,
    rating: 5.0,
    reviewsCount: 94,
    bio: 'Umurtqa sog‘lig‘i, egiluvchanlik va nafas texnikasi bo‘yicha xalqaro RYT-500 yo‘riqchisi.',
    certifications: ['RYT-500 Yoga', 'STOTT Pilates', 'Reabilitatsiya'],
    initials: 'MT',
    accentClass: 'from-sky-500 to-indigo-500',
    pricePerSession: 150_000,
    availableTimes: ['09:00', '11:00', '16:30', '18:30'],
  },
  {
    id: 'tr-3',
    name: 'Bobur Raximov',
    specialty: 'Boks & HIIT Kardio',
    experienceYears: 9,
    rating: 4.8,
    reviewsCount: 156,
    bio: 'Boks bo‘yicha sport ustasi. Tezlik, koordinatsiya va yuqori intensivlikda yog‘ yoqish dasturlari muallifi.',
    certifications: ['Boks Sport Ustasi', 'HIIT Coach', 'FMS Level 1'],
    initials: 'BR',
    accentClass: 'from-orange-500 to-rose-500',
    pricePerSession: 170_000,
    availableTimes: ['07:30', '13:00', '17:30', '20:00'],
  },
  {
    id: 'tr-4',
    name: 'Dilnoza Saidova',
    specialty: 'Cycling & Core',
    experienceYears: 5,
    rating: 4.9,
    reviewsCount: 81,
    bio: 'Musiqiy ritmli indoor cycling va qorin mushaklarini mustahkamlash bo‘yicha energiyaga boy darslar olib boradi.',
    certifications: ['Schwinn Cycling', 'ACE Group Fitness'],
    initials: 'DS',
    accentClass: 'from-violet-500 to-fuchsia-500',
    pricePerSession: 140_000,
    availableTimes: ['08:30', '12:00', '18:00', '19:00'],
  },
];

export const DAYS_ORDER: DayKey[] = [
  'Dush',
  'Sesh',
  'Chor',
  'Pay',
  'Jum',
  'Shan',
  'Yak',
];

export function buildWeekDates(now: Date = new Date()): {
  day: DayKey;
  dateISO: string;
  dayNumber: number;
  isToday: boolean;
}[] {
  const jsDay = now.getDay();
  const mondayOffset = jsDay === 0 ? -6 : 1 - jsDay;
  const monday = new Date(now);
  monday.setHours(0, 0, 0, 0);
  monday.setDate(monday.getDate() + mondayOffset);
  const todayISO = toLocalDateISO(now);

  return DAYS_ORDER.map((day, idx) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + idx);
    const dateISO = toLocalDateISO(d);
    return {
      day,
      dateISO,
      dayNumber: d.getDate(),
      isToday: dateISO === todayISO,
    };
  });
}

export function createInitialWorkouts(now: Date = new Date()): WorkoutClass[] {
  const week = buildWeekDates(now);
  const dateByDay = Object.fromEntries(week.map((w) => [w.day, w.dateISO])) as Record<
    DayKey,
    string
  >;

  return [
    {
      id: 'cls-1',
      day: 'Dush',
      dateISO: dateByDay.Dush,
      startTime: '08:00',
      endTime: '09:00',
      durationMinutes: 60,
      title: 'Morning CrossFit WOD',
      category: 'CrossFit',
      level: 'O‘rta',
      room: 'A-Zali (Funktsional)',
      trainerId: 'tr-1',
      trainerName: 'Jasur Karimov',
      totalSpots: 15,
      bookedSpots: 12,
      isUserBooked: false,
      reminderEnabled: true,
      description: 'Kuch, chidamlilik va jamoaviy motivatsiyaga boy tonggi WOD.',
    },
    {
      id: 'cls-2',
      day: 'Dush',
      dateISO: dateByDay.Dush,
      startTime: '19:00',
      endTime: '20:00',
      durationMinutes: 60,
      title: 'Power Boxing & Bag Work',
      category: 'Boks',
      level: 'O‘rta',
      room: 'Ring Zali',
      trainerId: 'tr-3',
      trainerName: 'Bobur Raximov',
      totalSpots: 12,
      bookedSpots: 10,
      isUserBooked: true,
      reminderEnabled: true,
      description: 'Zarba texnikasi, qopda ishlash va yuqori kaloriyali kardio.',
    },
    {
      id: 'cls-3',
      day: 'Sesh',
      dateISO: dateByDay.Sesh,
      startTime: '09:30',
      endTime: '10:30',
      durationMinutes: 60,
      title: 'Vinyasa Flow Yoga',
      category: 'Yoga',
      level: 'Boshlang‘ich',
      room: 'Zen Studiya',
      trainerId: 'tr-2',
      trainerName: 'Madina Tursunova',
      totalSpots: 16,
      bookedSpots: 9,
      isUserBooked: false,
      reminderEnabled: true,
      description: 'Egiluvchanlikni oshirish va stressni kamaytirish uchun muvozanatli oqim.',
    },
    {
      id: 'cls-4',
      day: 'Sesh',
      dateISO: dateByDay.Sesh,
      startTime: '18:30',
      endTime: '19:20',
      durationMinutes: 50,
      title: 'Pulse Indoor Cycling',
      category: 'Cycling',
      level: 'Yuqori',
      room: 'Spinning Zali',
      trainerId: 'tr-4',
      trainerName: 'Dilnoza Saidova',
      totalSpots: 20,
      bookedSpots: 20,
      isUserBooked: false,
      reminderEnabled: true,
      description: 'Tez tempdagi kardio poyga — bir darsda 600 kkal gacha sarf.',
    },
    {
      id: 'cls-5',
      day: 'Chor',
      dateISO: dateByDay.Chor,
      startTime: '18:00',
      endTime: '19:00',
      durationMinutes: 60,
      title: 'Core & Posture Pilates',
      category: 'Pilates',
      level: 'Boshlang‘ich',
      room: 'Zen Studiya',
      trainerId: 'tr-2',
      trainerName: 'Madina Tursunova',
      totalSpots: 14,
      bookedSpots: 11,
      isUserBooked: false,
      reminderEnabled: true,
      description: 'Umurtqa va qorin mushaklarini chuqur mustahkamlash.',
    },
    {
      id: 'cls-6',
      day: 'Chor',
      dateISO: dateByDay.Chor,
      startTime: '20:00',
      endTime: '21:00',
      durationMinutes: 60,
      title: 'Evening CrossFit Engine',
      category: 'CrossFit',
      level: 'Yuqori',
      room: 'A-Zali (Funktsional)',
      trainerId: 'tr-1',
      trainerName: 'Jasur Karimov',
      totalSpots: 15,
      bookedSpots: 13,
      isUserBooked: false,
      reminderEnabled: true,
      description: 'Interval ergometr va shtanga komplekslari.',
    },
    {
      id: 'cls-7',
      day: 'Pay',
      dateISO: dateByDay.Pay,
      startTime: '19:30',
      endTime: '20:30',
      durationMinutes: 60,
      title: 'Technical Boxing Sparring',
      category: 'Boks',
      level: 'Yuqori',
      room: 'Ring Zali',
      trainerId: 'tr-3',
      trainerName: 'Bobur Raximov',
      totalSpots: 10,
      bookedSpots: 7,
      isUserBooked: false,
      reminderEnabled: true,
      description: 'Himoya, oyoq harakati va juftlik mashqlari.',
    },
    {
      id: 'cls-8',
      day: 'Jum',
      dateISO: dateByDay.Jum,
      startTime: '18:30',
      endTime: '19:20',
      durationMinutes: 50,
      title: 'Friday Fat-Burn Cycling',
      category: 'Cycling',
      level: 'O‘rta',
      room: 'Spinning Zali',
      trainerId: 'tr-4',
      trainerName: 'Dilnoza Saidova',
      totalSpots: 20,
      bookedSpots: 16,
      isUserBooked: false,
      reminderEnabled: true,
      description: 'Hafta yakunidagi energiya portlashi.',
    },
    {
      id: 'cls-9',
      day: 'Shan',
      dateISO: dateByDay.Shan,
      startTime: '10:30',
      endTime: '11:30',
      durationMinutes: 60,
      title: 'Weekend CrossFit Team',
      category: 'CrossFit',
      level: 'O‘rta',
      room: 'A-Zali (Funktsional)',
      trainerId: 'tr-1',
      trainerName: 'Jasur Karimov',
      totalSpots: 18,
      bookedSpots: 14,
      isUserBooked: false,
      reminderEnabled: true,
      description: 'Juftliklarda bajariladigan jamoaviy shanba mashg‘uloti.',
    },
    {
      id: 'cls-10',
      day: 'Yak',
      dateISO: dateByDay.Yak,
      startTime: '11:00',
      endTime: '12:00',
      durationMinutes: 60,
      title: 'Sunday Recovery Yoga',
      category: 'Yoga',
      level: 'Boshlang‘ich',
      room: 'Zen Studiya',
      trainerId: 'tr-2',
      trainerName: 'Madina Tursunova',
      totalSpots: 16,
      bookedSpots: 8,
      isUserBooked: false,
      reminderEnabled: true,
      description: 'Haftalik yuklamadan keyingi chuqur cho‘zilish va tiklanish.',
    },
  ];
}

export function createInitialMembership(
  userId: number,
  now: Date = new Date(),
): UserMembership {
  return {
    status: 'active',
    isActive: true,
    planId: 'pro-3m',
    planTitle: 'Pro',
    startedAt: addDaysISO(now, -28),
    expiresAt: addDaysISO(now, 62),
    daysLeft: 62,
    totalDays: 90,
    isFrozen: false,
    frozenAt: null,
    frozenUntil: null,
    freezeDaysAllowed: 14,
    freezeDaysUsed: 0,
    freezeHistory: [],
    qrSeed: `pf_${userId}_demo`,
  };
}

export function createInitialVisits(now: Date = new Date()): VisitRecord[] {
  return [
    {
      id: 'v-1',
      dateISO: addDaysISO(now, -1),
      time: '19:02',
      activity: 'Power Boxing & Bag Work',
      zone: 'Ring Zali',
    },
    {
      id: 'v-2',
      dateISO: addDaysISO(now, -3),
      time: '08:05',
      activity: 'Morning CrossFit WOD',
      zone: 'A-Zali',
    },
    {
      id: 'v-3',
      dateISO: addDaysISO(now, -5),
      time: '18:27',
      activity: 'Trenajyor Zali',
      zone: 'Asosiy zal',
    },
    {
      id: 'v-4',
      dateISO: addDaysISO(now, -8),
      time: '10:32',
      activity: 'Weekend CrossFit Team',
      zone: 'A-Zali',
    },
    {
      id: 'v-5',
      dateISO: addDaysISO(now, -11),
      time: '18:10',
      activity: 'Pulse Indoor Cycling',
      zone: 'Spinning Zali',
    },
  ];
}

export function createInitialReferral(userId: number): ReferralInfo {
  return {
    code: `REF-${userId.toString(36).toUpperCase()}`,
    invitedCount: 2,
    bonusDaysEarned: 14,
    bonusPerInviteDays: 7,
  };
}

export const INITIAL_STREAK: StreakState = {
  weeklyStreak: 4,
  workoutsCompletedForReward: 10,
  rewardTargetWorkouts: 12,
  rewardClaimed: false,
  rewardTitle: 'Bepul Protein Kokteyli yoki Sochiq',
  daysSinceLastVisit: 1,
};

export function createLeaderboard(currentUserName: string): LeaderboardEntry[] {
  return [
    {
      id: 'lb-1',
      name: 'Azizbek Xolmatov',
      initials: 'AX',
      visitsThisMonth: 22,
      runningKmThisMonth: 104,
      streakWeeks: 9,
    },
    {
      id: 'lb-2',
      name: 'Kamola Rustamova',
      initials: 'KR',
      visitsThisMonth: 19,
      runningKmThisMonth: 89,
      streakWeeks: 7,
    },
    {
      id: 'lb-3',
      name: currentUserName,
      initials: currentUserName.slice(0, 2).toUpperCase(),
      visitsThisMonth: 16,
      runningKmThisMonth: 74,
      streakWeeks: 4,
      isCurrentUser: true,
    },
    {
      id: 'lb-4',
      name: 'Timur Yuldashev',
      initials: 'TY',
      visitsThisMonth: 14,
      runningKmThisMonth: 62,
      streakWeeks: 4,
    },
    {
      id: 'lb-5',
      name: 'Nilufar Akramova',
      initials: 'NA',
      visitsThisMonth: 11,
      runningKmThisMonth: 48,
      streakWeeks: 3,
    },
  ];
}

export const MACHINE_GUIDES: MachineGuide[] = [
  {
    id: 'm-1',
    qrCode: 'PULSEFIT-EQ-CHEST01',
    name: 'Chest Press (Ko‘krak jimi)',
    muscleGroup: 'Ko‘krak va Triceps',
    zone: 'Kuch zonasi • №04',
    durationSec: 15,
    motionType: 'press',
    steps: [
      'O‘rindiq balandligini tutqichlar ko‘krak o‘rtasiga to‘g‘ri keladigan qilib sozlang.',
      'Kuraklaringizni suyanchiqqa mahkam bosing va nafas chiqarib oldinga itaring.',
      'Tirsaklarni to‘liq qulflamasdan sekin (2 soniya) boshlang‘ich holatga qaytaring.',
    ],
    safetyTip: 'Beldan egilmang — qorin mushaklarini tarang ushlang.',
  },
  {
    id: 'm-2',
    qrCode: 'PULSEFIT-EQ-LAT02',
    name: 'Lat Pulldown (Yuqori blok tortish)',
    muscleGroup: 'Orqa keng mushaklari',
    zone: 'Kuch zonasi • №09',
    durationSec: 15,
    motionType: 'pull',
    steps: [
      'Tizza yostiqchasini oyoqlaringiz qimirlamaydigan qilib pastga tushiring.',
      'Grifni yelka kengligidan biroz kengroq ushlab, ko‘krak yuqorisiga torting.',
      'Tirsaklarni pastga va orqaga yo‘naltiring, kuraklarni birlashtiring.',
    ],
    safetyTip: 'Grifni bo‘yin orqasiga emas, faqat old ko‘krak tomonga torting.',
  },
  {
    id: 'm-3',
    qrCode: 'PULSEFIT-EQ-LEG03',
    name: 'Leg Press 45° (Oyoq jimi)',
    muscleGroup: 'Kvadriceps va Son',
    zone: 'Oyoq zonasi • №14',
    durationSec: 15,
    motionType: 'squat',
    steps: [
      'Oyoqlarni platformaga yelka kengligida qo‘ying, tovonlar to‘liq tegib tursin.',
      'Xavfsizlik tutqichlarini ochib, tizzalarni ko‘krakka 90° gacha tushiring.',
      'Tovon orqali itarib ko‘taring, tizzani oxirigacha qulflab qo‘ymang.',
    ],
    safetyTip: 'Dumbangiz suyanchiqdan ko‘tarilib ketmasligi kerak.',
  },
  {
    id: 'm-4',
    qrCode: 'PULSEFIT-EQ-ROW04',
    name: 'Concept2 Eshkak (Rowing)',
    muscleGroup: 'Butun tana & Kardio',
    zone: 'Kardio zonasi • №02',
    durationSec: 15,
    motionType: 'cardio',
    steps: [
      'Avval oyoqlar bilan kuchli itaring (60% kuch).',
      'Keyin gavdani biroz orqaga oling va qo‘llarni qovurg‘aga torting.',
      'Qaytishda teskari tartib: qo‘l → gavda → tizzani bukish.',
    ],
    safetyTip: 'Orqangizni bukchaytirmang, harakat ritmini bir tekis saqlang.',
  },
];

export function createInitialExerciseLogs(now: Date = new Date()): ExerciseLogEntry[] {
  return [
    {
      id: 'log-1',
      exerciseName: 'Bench Press (Shtanga jim)',
      weightKg: 60,
      reps: 10,
      sets: 4,
      dateISO: addDaysISO(now, -21),
    },
    {
      id: 'log-2',
      exerciseName: 'Bench Press (Shtanga jim)',
      weightKg: 65,
      reps: 9,
      sets: 4,
      dateISO: addDaysISO(now, -14),
    },
    {
      id: 'log-3',
      exerciseName: 'Bench Press (Shtanga jim)',
      weightKg: 70,
      reps: 8,
      sets: 4,
      dateISO: addDaysISO(now, -7),
    },
    {
      id: 'log-4',
      exerciseName: 'Bench Press (Shtanga jim)',
      weightKg: 75,
      reps: 8,
      sets: 4,
      dateISO: addDaysISO(now, -1),
    },
    {
      id: 'log-5',
      exerciseName: 'Squat (O‘tirib-turish)',
      weightKg: 80,
      reps: 8,
      sets: 4,
      dateISO: addDaysISO(now, -10),
    },
    {
      id: 'log-6',
      exerciseName: 'Squat (O‘tirib-turish)',
      weightKg: 90,
      reps: 8,
      sets: 4,
      dateISO: addDaysISO(now, -2),
    },
  ];
}

export const BAR_MENU: BarMenuItem[] = [
  {
    id: 'bar-1',
    name: 'Whey Protein Kokteyli (Shokolad)',
    category: 'Kokteyl',
    description: '30g oqsil, bodom suti va banan bilan',
    proteinGrams: 30,
    kcal: 220,
    price: 38_000,
  },
  {
    id: 'bar-2',
    name: 'BCAA + Elektrolit Tropik',
    category: 'Ichimlik',
    description: 'Mashg‘ulotdan keyin mushak tiklanishi uchun',
    kcal: 25,
    price: 28_000,
  },
  {
    id: 'bar-3',
    name: 'Double Espresso / Amerikano',
    category: 'Kofe',
    description: '100% Arabika — energiya va fokus uchun',
    kcal: 5,
    price: 22_000,
  },
  {
    id: 'bar-4',
    name: 'Protein Bar (Karamel-Yeryong‘oq)',
    category: 'Snack',
    description: 'Shakarsiz, 20g oqsilga boy tamaddi',
    proteinGrams: 20,
    kcal: 195,
    price: 25_000,
  },
];

export function createInitialLocker(now: Date = new Date()): LockerState {
  return {
    lockerNumber: 'B-42',
    zone: 'Erkaklar kiyim xonasi',
    isLocked: true,
    batteryPercent: 94,
    lastUpdatedAt: now.toISOString(),
  };
}

export const TRANSFORMATION_STORIES: TransformationStory[] = [
  {
    id: 'tr-story-1',
    memberName: 'Sherzod M., 29 yosh',
    durationLabel: '4 oy',
    resultBadge: '−14 kg vazn',
    beforeStats: '94 kg • 28% yog‘',
    afterStats: '80 kg • 15% yog‘',
    program: 'CrossFit + KBJU nazorati',
    story:
      'Haftasiga 4 marta tonggi guruh darslariga keldim va Fitnes-Bar kokteyllari bilan ovqatlanishni tartibga soldim.',
  },
  {
    id: 'tr-story-2',
    memberName: 'Malika S., 25 yosh',
    durationLabel: '5 oy',
    resultBadge: '+5 kg tonus & egiluvchanlik',
    beforeStats: 'Bel og‘rig‘i • 52 kg',
    afterStats: 'Sog‘lom umurtqa • 57 kg',
    program: 'Pilates + Shaxsiy murabbiy',
    story:
      'Ofis ishidan keyingi bel og‘riqlari 2 oyda yo‘qoldi. Jadvaldan darslarga oldindan yozilish intizomni saqlashga yordam berdi.',
  },
  {
    id: 'tr-story-3',
    memberName: 'Javohir R., 33 yosh',
    durationLabel: '6 oy',
    resultBadge: '+35 kg jimda o‘sish',
    beforeStats: '60 kg bench press',
    afterStats: '95 kg bench press',
    program: 'Kuch dasturi + Kundalik',
    story:
      'Mashg‘ulot kundaligida har bir kilogrammni yozib borish o‘sishimni aniq ko‘rsatib turdi.',
  },
];

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'faq-1',
    question: 'Birinchi mashg‘ulotga nimalar olib kelish kerak?',
    answer:
      'Qulay sport kiyimi, toza krossovka (faqat zal uchun) va suv shishasi yetarli. Sochiq va dush vositalari Pro/VIP tariflarda bepul taqdim etiladi.',
  },
  {
    id: 'faq-2',
    question: 'Dush, sauna va sochiq xizmatlari narx ichidami?',
    answer:
      'Dush va elektron shkafcha barcha tariflarda mavjud. Sauna va bepul sochiq xizmati Pro va VIP abonementlar ichiga kiritilgan.',
  },
  {
    id: 'faq-3',
    question: 'Abonementni boshqa odamga o‘tkazish yoki muzlatish mumkinmi?',
    answer:
      'Safar yoki kasallik paytida ilova ichidan («Karta» bo‘limi) 7 yoki 14 kunga bepul muzlatishingiz mumkin. Abonementni qayta rasmiylashtirish resepshn orqali 1 marta amalga oshiriladi.',
  },
  {
    id: 'faq-4',
    question: 'Elektron shkafcha va QR-karta internetsiz ham ishlaydimi?',
    answer:
      'Xavfsizlik uchun QR-karta har 30 soniyada yangilanadi, shkafcha esa Bluetooth/Wi-Fi orqali ilova bilan bog‘lanadi. Zal ichida bepul PulseFit Wi-Fi ishlaydi.',
  },
];
