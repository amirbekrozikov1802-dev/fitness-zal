# 📱 Fitnes Zal Telegram Mini App (TMA): Professional Texnik va Biznes Reja

**Texnologik Stack:** React 18+, Vite, TypeScript, Tailwind CSS (Mobile-First), `@twa-dev/sdk` (Telegram WebApp SDK), Telegram Bot API.

---

## 1. Loyiha Konsepsiyasi va Biznes Maqsadi

Oddiy veb-saytdan farqli o'laroq, **Telegram Mini App (TMA)** mijozning telefonida doimiy ochiq turadigan "cho'ntak fitnes-klubi" vazifasini bajaradi. 

### Asosiy maqsadlar:
1. **Konversiyani oshirish:** Mijozga ro'yxatdan o'tish va to'lov qilish uchun ortiqcha to'siqlarni (login/parol, SMS kod) olib tashlash.
2. **Mijozni ushlab qolish (Retention):** Shaxsiy kabinet, tashriflar statistikasi va Telegram bot orqali avtomatik eslatmalar yordamida mijozning zalga qatnash intizomini oshirish.
3. **Avtomatlashtirish:** Resepshn xodimlarining ish yukini kamaytirish (QR-kod orqali kirish, guruh mashg'ulotlariga mustaqil yozilish).

---

## 2. Loyiha Arxitekturasi (`src/` tuzilmasi)

TypeScript yordamida kengaytiriladigan (scalable) va xatosiz kod yozish uchun quyidagi arxitekturadan foydalaniladi:

```text
src/
├── api/             # Backend va Telegram Bot API so'rovlari (axios/fetch)
├── assets/          # Optimallashtirilgan .webp rasmlar, SVG ikonkalar, Lottie animatsiyalar
├── components/      # Umumiy UI komponentlar (BottomNav, Modal, QRCard, HapticButton)
├── hooks/           # Maxsus hooklar (useTelegram, useTheme, useUserSubscription)
├── pages/           # Asosiy sahifalar (Home, Schedule, Pass, Profile)
├── data/            # Boshlang'ich statik ma'lumotlar (tariflar, murabbiylar)
├── types/           # TypeScript interfeyslari (telegram.d.ts, models.ts)
├── utils/           # Yordamchi funksiyalar (BMI hisoblagich, sana formatlash)
├── App.tsx          # Asosiy marshrutlash va Telegram SDK initsializatsiyasi
└── main.tsx         # Kirish nuqtasi
```

---

## 3. Funksional Bo'limlar va UX/UI Yechimlar

Telegram Mini App interfeysi native mobil ilovalarga (iOS/Android) maksimal darajada o'xshash bo'lishi kerak. Buning uchun **Bottom Navigation Bar** (pastki menyu) tizimi qo'llaniladi.

### 3.1. Bottom Navigation (Pastki Navigatsiya Paneli)
Ekranning pastki qismida bosh barmoq bilan bosishga qulay 4 ta asosiy bo'lim:
1. **Asosiy (Home):** Aksiyalar, tariflar, BMI kalkulyator va tezkor yozilish.
2. **Jadval (Schedule):** Guruhli mashg'ulotlarga yozilish.
3. **Karta (My Pass):** Zalga kirish uchun QR-kod va abonement holati.
4. **Profil (Profile):** Shaxsiy ma'lumotlar, tarix va murabbiylar bilan aloqa.

### 3.2. "Asosiy" Sahifa (Home & Conversion)
* **Salomlashuv bloki:** Telegram API dan olingan foydalanuvchi ismi va avatari bilan shaxsiylashtirilgan salom (masalan: *"Salom, Sardor! Bugun mashg'ulotga tayyormisiz?"*).
* **Abonementlar (Pricing):** 
  * *Start (1 oy)*, *Pro (3 oy — Eng ommabop)*, *VIP (12 oy)*.
  * Tarif tanlanganda Telegramning pastki qismidagi native **`MainButton`** faollashadi (*"Tarifni rasmiylashtirish — 450 000 so'm"*).
* **Interaktiv BMI Kalkulyator:** Foydalanuvchi bo'yi va vaznini slayder (`<input type="range">`) orqali tanlaydi, natija real vaqtda hisoblanib, mos mashg'ulot dasturi tavsiya etiladi.

### 3.3. "Jadval" Sahifasi (Interactive Booking)
* **Hafta kunlari filtri:** Gorizontal skroll qilinadigan kunlar paneli.
* **Mashg'ulot kartochkalari:** Vaqti, yo'nalish (*CrossFit, Yoga, Boks, Pilates*), murabbiy va **jonli joylar hisoblagichi** (masalan: *15 ta joydan 3 tasi qoldi*).
* **Band qilish:** *"Yozilish"* tugmasi bosilganda `HapticFeedback` (yengil vibratsiya) ishlaydi va mijoz ro'yxatga qo'shiladi. Mashg'ulotdan 1 soat oldin Telegram bot unga eslatma yuboradi.

### 3.4. "Karta" Sahifasi (Digital Pass & Freeze)
* **Dinamik QR-Kod:** Har bir foydalanuvchining Telegram ID si va aktiv obunasi asosida generatsiya qilingan QR-kod. Zalga kirishda turniket yoki administrator skaneriga ko'rsatiladi.
* **Abonement holati:** Qolgan kunlar soni (progress-bar ko'rinishida) va tugash sanasi.
* **Muzlatish (Freeze) funksiyasi:** Mijoz safarga ketganda o'z abonementini ilova ichidan 7 yoki 14 kunga mustaqil muzlatib qo'yish imkoniyati.

### 3.5. "Profil" Sahifasi (Retention & Gamification)
* **Tashriflar statistikasi:** Shu oyda nechta mashg'ulotga kelgani va ketma-ketlik (Streak — masalan: *"🔥 3 hafta uzluksiz"*).
* **Murabbiylar katalogi:** Murabbiy profiliga kirib, unga shaxsiy mashg'ulot (Personal Training) uchun so'rov qoldirish.
* **Referal tizimi:** *"Do'stingizni taklif qiling va abonementingizga +7 kun bepul qo'shib oling"* tugmasi (Telegram `switchInlineQuery` orqali do'stlarga tayyor taklifnoma yuborish).

---

## 4. Telegram WebApp SDK Integratsiyasi (Texnik Qism)

Loyihada `@twa-dev/sdk` kutubxonasidan foydalanish kod yozishni ancha osonlashtiradi:

```bash
npm install @twa-dev/sdk lucide-react qrcode.react
```

### TypeScript Ma'lumotlar Modellari (`src/types/models.ts`)

```typescript
export interface TelegramUser {
  id: number;
  first_name: string;
  last_name?: string;
  username?: string;
  photo_url?: string;
}

export interface SubscriptionPlan {
  id: string;
  title: string;
  durationMonths: number;
  price: number;
  formattedPrice: string;
  features: string[];
  isPopular?: boolean;
  freezeDaysAllowed: number;
}

export interface UserMembership {
  isActive: boolean;
  planTitle: string;
  daysLeft: number;
  totalDays: number;
  expiresAt: string;
  isFrozen: boolean;
  qrToken: string;
}

export interface WorkoutClass {
  id: string;
  day: 'Dush' | 'Sesh' | 'Chor' | 'Pay' | 'Jum' | 'Shan';
  startTime: string;
  endTime: string;
  title: string;
  trainerName: string;
  totalSpots: number;
  bookedSpots: number;
  isUserBooked: boolean;
}
```

---

## 5. Xavfsizlik va To'lov Tizimlari (Production Darajasi)

Agar ilova orqali real to'lovlar qabul qilinsa, quyidagi qoidalarga amal qilish shart:

1. **`initData` Validatsiyasi:** Foydalanuvchi ma'lumotlari soxtalashtirilmaganligini tekshirish uchun Telegram beradigan `WebApp.initData` satrini backendda `BOT_TOKEN` yordamida HMAC-SHA256 algoritmi bilan tekshirish kerak.
2. **To'lov Integratsiyasi:**
   * **Telegram Payments API:** O'zbekistondagi **Click** yoki **Payme** provayderlarini to'g'ridan-to'g'ri `@BotFather` orqali botga ulash (`WebApp.openInvoice()` funksiyasi orqali ilovadan chiqmasdan to'lov qilish).
3. **Xavfsiz API So'rovlar:** Barcha tokenlar va maxfiy kalitlar `.env` faylida saqlanadi, frontenddan to'g'ridan-to'g'ri bot tokenini ko'rsatmaslik uchun kichik serverless funksiya (masalan, Vercel Functions yoki Cloudflare Workers) orqali so'rov yuborish tavsiya etiladi.

---

## 6. UI/UX va Dizayn Qoidalari (Telegram Native Feel)

* **Ranglar Moslashuvi:** Telegram foydalanuvchining mavzusiga (Dark/Light mode) qarab ranglarni o'zgartirishi mumkin, lekin fitnes zal brendi uchun **majburiy Dark Mode** (`bg-zinc-950`) va yorqin aksent (`lime-400` yoki `orange-500`) eng yaxshi ishlaydi. Buning uchun `WebApp.setHeaderColor('#09090b')` va `WebApp.setBackgroundColor('#09090b')` metodlarini chaqiring.
* **To'liq Ekran (Full Screen):** Ilova ochilishi bilan `WebApp.expand()` funksiyasini ishga tushiring, shunda ilova yarim ekran emas, to'liq ekran bo'lib ochiladi.
* **Yopilishdan Himoya:** Agar foydalanuvchi to'lov yoki ariza formasini to'ldirayotgan bo'lsa, tasodifan pastga surib yopib yubormasligi uchun `WebApp.enableClosingConfirmation()` ni yoqing.
* **Haptik Aloqa (Tebranish):** Har bir muhim tugma bosilganda `WebApp.HapticFeedback.impactOccurred('light')`, muvaffaqiyatli amal bajarilganda esa `WebApp.HapticFeedback.notificationOccurred('success')` chaqirilishi kerak.

---

## 7. Bosqichma-Bosqich Ishga Tushirish Rejasi (Roadmap)

* **1-Hafta (UI va Arxitektura):** Vite + React + TypeScript loyihasini sozlash, Tailwind dizayn tizimini yaratish, 4 ta asosiy sahifa maketini (Mobile-First) yig'ish.
* **2-Hafta (Telegram SDK va Interaktivlik):** `@twa-dev/sdk` ulash, foydalanuvchi ma'lumotlarini chiqarish, BMI kalkulyator, QR-kod generatsiyasi va Haptic feedback qo'shish.
* **3-Hafta (Bot va Arizalar):** Telegram bot bilan integratsiya, sinov mashg'uloti va tarif sotib olish arizalarini administrator guruhiga yuborish.
* **4-Hafta (Deploy va Test):** Loyihani Vercel yoki Netlify'ga joylash (HTTPS majburiy), `@BotFather` orqali Menu Button ga havolani ulash va real qurilmalarda (iOS va Android) test qilish.