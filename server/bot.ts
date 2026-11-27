import { SUBSCRIPTION_PLANS, createInitialWorkouts } from '../src/data/mockData';

interface TgUpdate {
  update_id: number;
  message?: {
    message_id: number;
    from?: { id: number; first_name?: string; username?: string };
    chat: { id: number; type: string };
    text?: string;
    successful_payment?: {
      total_amount: number;
      currency: string;
      invoice_payload: string;
    };
  };
  pre_checkout_query?: {
    id: string;
    from: { id: number };
    currency: string;
    total_amount: number;
    invoice_payload: string;
  };
}

interface BotOptions {
  botToken: string;
  webAppUrl?: string;
  adminChatId?: string;
}

const knownUserChatIds = new Map<number, number>();

export async function sendSmartNotificationToUser(
  botToken: string,
  userId: number,
  type: 'expiry_3d' | 'inactive_5d',
  daysLeft = 3,
): Promise<{ sentToTelegram: boolean; message: string }> {
  const message =
    type === 'expiry_3d'
      ? `⏳ Abonementingiz tugashiga ${Math.min(3, Math.max(1, daysLeft))} kun qoldi! Bugun uzaytirsangiz 15% chegirma (promokod: PULSE15) amal qiladi.`
      : `💪 Sizni sog‘indik! 5 kundan beri zalda ko‘rinmadingiz — bugun 45 daqiqalik mashg‘ulotga kelasizmi?`;

  const chatId = knownUserChatIds.get(userId) ?? userId;
  if (!botToken) {
    return { sentToTelegram: false, message };
  }

  try {
    const res = await callTelegram(botToken, 'sendMessage', {
      chat_id: chatId,
      text: message,
    });
    return { sentToTelegram: res.ok, message };
  } catch {
    return { sentToTelegram: false, message };
  }
}

async function callTelegram<T>(
  botToken: string,
  method: string,
  body?: Record<string, unknown>,
): Promise<{ ok: boolean; result?: T; description?: string }> {
  const res = await fetch(`https://api.telegram.org/bot${botToken}/${method}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  return (await res.json()) as { ok: boolean; result?: T; description?: string };
}

function isValidHttpsUrl(url?: string): url is string {
  if (!url) return false;
  try {
    const parsed = new URL(url.trim());
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export async function startTelegramBot(options: BotOptions): Promise<void> {
  const { botToken, webAppUrl, adminChatId } = options;
  if (!botToken) return;

  try {
    const me = await callTelegram<{ id: number; username?: string }>(
      botToken,
      'getMe',
    );
    if (!me.ok || !me.result) {
      console.error('[PulseFit Bot] Token yaroqsiz:', me.description);
      return;
    }

    console.log(`[PulseFit Bot] @${me.result.username} muvaffaqiyatli ulandi!`);

    // Polling ishlashi uchun eski webhookni o'chiramiz
    await callTelegram(botToken, 'deleteWebhook', { drop_pending_updates: false });

    const hasHttpsApp = isValidHttpsUrl(webAppUrl);
    if (hasHttpsApp) {
      await callTelegram(botToken, 'setChatMenuButton', {
        menu_button: {
          type: 'web_app',
          text: '🏋️ Ilovani ochish',
          web_app: { url: webAppUrl },
        },
      });
      console.log(`[PulseFit Bot] Menu Button ulandi: ${webAppUrl}`);
    } else {
      console.log(
        '[PulseFit Bot] Eslatma: Telegram Mini App tugmasi uchun .env da HTTPS WEBAPP_URL (masalan ngrok/cloudflared) kiriting.',
      );
    }

    let offset = 0;
    let running = true;

    const poll = async () => {
      while (running) {
        try {
          const resp = await callTelegram<TgUpdate[]>(botToken, 'getUpdates', {
            offset,
            timeout: 25,
            allowed_updates: ['message', 'pre_checkout_query'],
          });

          if (!resp.ok || !Array.isArray(resp.result)) {
            await new Promise((r) => setTimeout(r, 3000));
            continue;
          }

          for (const update of resp.result) {
            offset = update.update_id + 1;
            await handleUpdate(botToken, update, webAppUrl, adminChatId);
          }
        } catch (err) {
          console.error('[PulseFit Bot] Polling xatosi:', err);
          await new Promise((r) => setTimeout(r, 3000));
        }
      }
    };

    void poll();
  } catch (err) {
    console.error('[PulseFit Bot] Ishga tushirishda xatolik:', err);
  }
}

async function handleUpdate(
  botToken: string,
  update: TgUpdate,
  webAppUrl?: string,
  adminChatId?: string,
): Promise<void> {
  if (update.pre_checkout_query) {
    await callTelegram(botToken, 'answerPreCheckoutQuery', {
      pre_checkout_query_id: update.pre_checkout_query.id,
      ok: true,
    });
    return;
  }

  const msg = update.message;
  if (!msg) return;

  const chatId = msg.chat.id;
  const firstName = msg.from?.first_name || 'Do‘st';
  if (msg.from?.id) {
    knownUserChatIds.set(msg.from.id, chatId);
  }

  if (msg.successful_payment) {
    const amount = Math.round(msg.successful_payment.total_amount / 100);
    await callTelegram(botToken, 'sendMessage', {
      chat_id: chatId,
      text: `✅ To‘lovingiz qabul qilindi (${amount.toLocaleString('uz-UZ')} so‘m)! Abonementingiz va QR-kartangiz faollashtirildi.`,
    });
    if (adminChatId) {
      await callTelegram(botToken, 'sendMessage', {
        chat_id: adminChatId,
        text: `💳 Yangi muvaffaqiyatli to‘lov: ${firstName} (${amount} so‘m)`,
      });
    }
    return;
  }

  const text = (msg.text || '').trim();
  const hasHttpsApp = isValidHttpsUrl(webAppUrl);

  const webAppMarkup = hasHttpsApp
    ? {
        inline_keyboard: [
          [
            {
              text: '🏋️ PulseFit Mini App ni ochish',
              web_app: { url: webAppUrl },
            },
          ],
        ],
      }
    : undefined;

  if (text.startsWith('/start')) {
    const refNote = text.includes('REF-')
      ? '\n\n🎁 Referal taklifnoma aniqlandi! Ilovaga kirganingizda bonus kunlar hisobga olinadi.'
      : '';

    const setupHint = hasHttpsApp
      ? 'Pastdagi tugma orqali fitnes-klub ilovasini oching:'
      : 'ℹ️ Bot ishlayapti! Telegram ichida Mini App ochish uchun `.env` faylida `WEBAPP_URL=https://...` (ngrok yoki Vercel HTTPS havola) ko‘rsating.\n\nHozircha quyidagi buyruqlardan foydalanishingiz mumkin:\n• /tariflar — Abonement narxlari\n• /jadval — Bugungi mashg‘ulotlar\n• /yordam — Yordam';

    await callTelegram(botToken, 'sendMessage', {
      chat_id: chatId,
      text: `Assalomu alaykum, ${firstName}! 💪\n\nPulseFit Fitnes Klubi botiga xush kelibsiz.${refNote}\n\n${setupHint}`,
      reply_markup: webAppMarkup,
    });
    return;
  }

  if (text.startsWith('/tariflar')) {
    const lines = SUBSCRIPTION_PLANS.map(
      (p) =>
        `• <b>${p.title}</b> (${p.durationMonths} oy) — <b>${p.formattedPrice}</b>\n  ${p.features[0]}`,
    ).join('\n\n');

    await callTelegram(botToken, 'sendMessage', {
      chat_id: chatId,
      parse_mode: 'HTML',
      text: `💳 <b>PulseFit Abonement Tariflari:</b>\n\n${lines}`,
      reply_markup: webAppMarkup,
    });
    return;
  }

  if (text.startsWith('/jadval')) {
    const classes = createInitialWorkouts()
      .slice(0, 5)
      .map(
        (w) =>
          `• <b>${w.day} ${w.startTime}</b> — ${w.title} (${w.trainerName})`,
      )
      .join('\n');

    await callTelegram(botToken, 'sendMessage', {
      chat_id: chatId,
      parse_mode: 'HTML',
      text: `📅 <b>Yaqin mashg‘ulotlar jadvali:</b>\n\n${classes}`,
      reply_markup: webAppMarkup,
    });
    return;
  }

  await callTelegram(botToken, 'sendMessage', {
    chat_id: chatId,
    text: 'Buyruqlar:\n/start — Boshlash\n/tariflar — Abonementlar\n/jadval — Mashg‘ulotlar jadvali',
    reply_markup: webAppMarkup,
  });
}
