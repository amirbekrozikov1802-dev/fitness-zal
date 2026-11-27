

# 🚀 Fitnes Zal Telegram Mini App (TMA): Mukammal Texnik va Biznes Reja (Audit & v2.0)

Ushbu hujjat [fitnes_zal_telegram_mini_app_loyiha_rejasi.md](./fitnes_zal_telegram_mini_app_loyiha_rejasi.md) dagi boshlang'ich rejaning chuqur texnik auditi, aniqlangan kamchiliklar va ularning **production darajasidagi yechimlari** asosida tuzilgan yakuniy arxitektura rejasidir.

---

## 1. Boshlang'ich Rejadagi Aniqlangan Kamchiliklar va Yechimlar

| # | Bo'lim | Boshlang'ich rejadagi kamchilik | Tuzatilgan mukammal yechim |
|---|--------|--------------------------------|----------------------------|
| 1 | **Ma'lumotlar modeli (`WorkoutClass`)** | `day` faqat `'Dush' \| ... \| 'Shan'` — Yakshanba (`Yak`) yo'q, aniq sana (`ISO date`) yo'q. `trainerName` string sifatida saqlangan (bog'liqlik yo'q). | 7 kunlik to'liq jadval + aniq `dateISO` (`YYYY-MM-DD`), `trainerId` orqali `Trainer` modeliga bog'lash, `category`, `level`, `room`, `durationMinutes` qo'shildi. |
| 2 | **Jadval UX (`Schedule`)** | Mashg'ulotga yozilish bor, lekin **bekor qilish (cancel)**, kategoriya filtri, o'tib ketgan vaqtni bloklash va to'lgan guruh holati yo'q. | Kategoriya filtrlari, bekor qilish (joyni qaytarish + haptic), o'tgan mashg'ulotlarni avtomatik bloklash, eslatma holati va jonli sig'im indikatori qo'shildi. |
| 3 | **Dinamik QR-kod (`Pass`)** | Modelda `qrToken: string` statik berilgan — skrinshot qilib boshqaga berish (fraud) xavfi bor. Dark mode'da skaner o'qiy olmaydi. | Har 30 soniyada yangilanuvchi vaqtga bog'liq token (`HMAC`/TOTP format) + jonli taymer, **yuqori kontrastli oq QR karta** va to'liq ekran yorqinlik rejimi. |
| 4 | **Muzlatish (`Freeze`)** | Faqat `isFrozen: boolean` bor. Qancha muzlatish kuni qolgani, muzlatish tugash sanasi va muddatidan oldin ochish yo'q. | `freezeDaysUsed`, `freezeDaysAllowed`, `frozenUntil`, avtomatik `expiresAt` uzaytirish va *"Muzlatishni bekor qilish"* funksiyasi qo'shildi. |
| 5 | **Navigatsiya & `MainButton`** | `MainButton` doimiy yoqilib qolishi, boshqa tabga o'tganda ham ko'rinib turishi va brauzerda test qilib bo'lmasligi hisobga olinmagan. | Route/tab-aware `MainButton` boshqaruvi, modal/drawerlar uchun native `BackButton` integratsiyasi va brauzerda ishlovchi **TMA Dev Simulator** paneli. |
| 6 | **Safe Area & Telegram SDK** | iOS/Android safe-area (`--tg-safe-area-inset-*`, `--tg-viewport-stable-height`) va SDK versiya tekshiruvi (`isVersionAtLeast`) yo'q. | CSS safe-area o'zgaruvchilari, `disableVerticalSwipes()`, versiya-xavfsiz SDK wrapper, faqat forma ochilganda yoqiladigan `ClosingConfirmation`. |
| 7 | **Xavfsizlik (`initData` & To'lov)** | `auth_date` muddati tekshiruvi, server tomonda narxni hisoblash (`tiyin`), `createInvoiceLink`, va QR tekshirish endpointi tavsiflanmagan. | `HMAC-SHA256` + `auth_date` (24 soat TTL) validatsiyasi, server-side `planId` narx lookup, Telegram Invoice API, reception QR verifikatsiya API. |
| 8 | **Testlash va Konfiguratsiya** | Unit testlar, `.env.example`, API kontrakt va loyihani darhol ishga tushirish skriptlari umuman yo'q. | Vitest unit testlari (BMI, Membership Freeze, `initData` HMAC, Booking sig'imi, QR token), Express backend va Vite proxy. |

---

## 2. Yakuniy Texnologik Stack va Arxitektura

- **Frontend:** React 18, TypeScript (strict), Vite 5, Tailwind CSS 3, `@twa-dev/sdk`, `lucide-react`, `qrcode.react`
- **Backend API (Node/Express + Serverless-ready):** TypeScript, Node `crypto` (HMAC-SHA256), Telegram Bot API (`sendMessage`, `createInvoiceLink`)
- **Testlash:** Vitest (biznes mantiq va kriptografik xavfsizlik testlari)

### Kengaytirilgan Loyiha Tuzilmasi

```text
webapp/
├── server/                       # Backend API (xavfsizlik, to'lov, bot, QR tekshiruv)
│   ├── index.ts                  # Express server va endpointlar (/api/auth, /api/plans, /api/bookings, /api/pass/verify, /api/invoices)
│   ├── telegramAuth.ts           # initData HMAC-SHA256 + auth_date TTL validatsiyasi
│   └── qrToken.ts                # Dinamik QR token generatsiyasi va verifikatsiyasi
├── src/
│   ├── api/                      # Backend bilan ishlovchi typed API mijoz
│   ├── components/               # Qayta ishlatiluvchi UI komponentlar
│   │   ├── BottomNav.tsx         # Safe-area moslashgan 4 bo'limli pastki navigatsiya
│   │   ├── MainButtonBar.tsx     # Telegram MainButton uchun brauzer fallback paneli
│   │   ├── QrPassCard.tsx        # 30s rotatsiyali oq kontrastli QR karta + fullscreen rejim
│   │   ├── TrainerModal.tsx      # Murabbiy profili va shaxsiy mashg'ulot so'rovi formasi
│   │   ├── TrialModal.tsx        # Bepul sinov mashg'ulotiga yozilish modali
│   │   └── Toast.tsx             # Bildirishnomalar tizimi
│   ├── context/
│   │   └── AppContext.tsx        # Global holat, localStorage sinxronizatsiyasi va biznes amallar
│   ├── data/
│   │   └── mockData.ts           # Tariflar, 7 kunlik jadval, murabbiylar, tashriflar tarixi
│   ├── hooks/
│   │   └── useTelegram.ts        # SDK lifecycle, Haptic, MainButton, BackButton, ClosingConfirmation
│   ├── lib/
│   │   └── telegram.ts           # Versiya-xavfsiz @twa-dev/sdk adapteri + Dev Mock
│   ├── pages/
│   │   ├── HomePage.tsx          # Salomlashuv, tariflar + MainButton, BMI kalkulyator, sinov darsi
│   │   ├── SchedulePage.tsx      # 7 kunlik jadval, kategoriya filtri, yozilish/bekor qilish
│   │   ├── PassPage.tsx          # Dinamik QR-karta, progress bar, 7/14 kun muzlatish & ochish
│   │   └── ProfilePage.tsx       # Tashrif statistikasi, streak, murabbiylar, referal tizimi
│   ├── types/
│   │   ├── models.ts             # Barcha qat'iy TypeScript domen modellari
│   │   └── telegram.ts           # Telegram WebApp kengaytirilgan tiplari
│   ├── utils/
│   │   ├── bmi.ts                # BMI hisoblash, tavsiyalar va ideal vazn oralig'i
│   │   ├── format.ts             # UZS narxlar va o'zbekcha sana/vaqt formatlash
│   │   └── membership.ts         # Abonement kunlari, muzlatish matematikasi, QR rotatsiya
│   ├── App.tsx                   # Tab routing, SDK initsializatsiya, modallar va dev bar
│   ├── index.css                 # Tailwind + Safe Area + Dark Mode stillar
│   └── main.tsx                  # Kirish nuqtasi
├── tests/                        # Vitest unit testlar
├── .env.example                  # Muhit o'zgaruvchilari shabloni
├── package.json
└── vite.config.ts
```

---

## 3. Xavfsizlik va Production Kriteriyalari

1. **`initData` Validatsiyasi (`server/telegramAuth.ts`):**
   - `WebAppData` kaliti bilan `HMAC-SHA256(BOT_TOKEN)` yaratiladi.
   - Barcha maydonlar alifbo tartibida saralanib tekshiriladi.
   - `auth_date` 24 soatdan eski bo'lsa so'rov rad etiladi (replay-attack himoyasi).
2. **Server-Side To'lov (`POST /api/invoices`):**
   - Mijoz faqat `planId` yuboradi; narx serverdagi tariflar jadvalidan olinib UZS tiyin (`price * 100`) ko'rinishida Telegram `createInvoiceLink` ga uzatiladi.
3. **Dinamik QR Pass (`server/qrToken.ts`):**
   - Har 30 soniyalik vaqt oynasi uchun `userId + membershipId + timeWindow` asosida imzolangan token yaratiladi.
   - Resepshn skaneri `POST /api/pass/verify` orqali joriy va oldingi 1 ta oynani (±30s clock skew) tekshiradi.
4. **Native Feel UX:**
   - Majburiy Dark Mode (`#09090b`), yuqori energiyali `lime-400` (#a3e635) va `orange-500` aksentlar.
   - Muhim amallarda `HapticFeedback`, formani to'ldirishda `enableClosingConfirmation()`, sub-ekranlarda `BackButton`.
