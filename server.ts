import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer as createViteServer } from 'vite';
import { PHONE_CATALOG, formatUzs } from './src/data/phones.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

interface OrderItemInput {
  phoneId: string;
  storage: string;
  colorName: string;
  quantity: number;
}

interface CustomerInput {
  fullName: string;
  phone: string;
  city: string;
  address: string;
  paymentMethod: 'naqd' | 'karta' | 'bolib_tolash';
  note?: string;
}

const PAYMENT_LABELS: Record<CustomerInput['paymentMethod'], string> = {
  naqd: 'Naqd pul (yetkazib berilganda)',
  karta: 'Uzcard / Humo / Visa karta orqali',
  bolib_tolash: "Muddatli to'lov (12 oygacha)",
};

function sanitizeText(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.replace(/[\r\n\t]+/g, ' ').trim().slice(0, maxLen);
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '64kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  app.post('/api/orders', async (req, res) => {
    try {
      const body = req.body as {
        items?: OrderItemInput[];
        customer?: CustomerInput;
      };

      if (!body || !Array.isArray(body.items) || body.items.length === 0 || body.items.length > 20) {
        return res.status(400).json({
          ok: false,
          error: "Buyurtma savati bo'sh yoki noto'g'ri formatda.",
        });
      }

      if (!body.customer || typeof body.customer !== 'object') {
        return res.status(400).json({
          ok: false,
          error: "Mijoz ma'lumotlari kiritilmagan.",
        });
      }

      const fullName = sanitizeText(body.customer.fullName, 100);
      const phone = sanitizeText(body.customer.phone, 30);
      const city = sanitizeText(body.customer.city, 60);
      const address = sanitizeText(body.customer.address, 200);
      const note = sanitizeText(body.customer.note ?? '', 250);
      const paymentMethod = body.customer.paymentMethod;

      if (fullName.length < 2) {
        return res.status(400).json({ ok: false, error: 'Ism va familiyani kiriting.' });
      }
      if (!/^[+\d\s()-]{7,25}$/.test(phone)) {
        return res.status(400).json({ ok: false, error: "Telefon raqami noto'g'ri kiritilgan." });
      }
      if (city.length < 2 || address.length < 3) {
        return res.status(400).json({ ok: false, error: "Shahar va yetkazib berish manzilini to'liq kiriting." });
      }
      if (!paymentMethod || !(paymentMethod in PAYMENT_LABELS)) {
        return res.status(400).json({ ok: false, error: "To'lov turini tanlang." });
      }

      const verifiedLines: Array<{
        title: string;
        storage: string;
        colorName: string;
        quantity: number;
        unitPriceUzs: number;
        lineTotalUzs: number;
      }> = [];

      let grandTotalUzs = 0;

      for (const item of body.items) {
        const phoneId = sanitizeText(item.phoneId, 60);
        const storage = sanitizeText(item.storage, 20);
        const colorName = sanitizeText(item.colorName, 40);
        const quantity = Number(item.quantity);

        if (!Number.isInteger(quantity) || quantity < 1 || quantity > 10) {
          return res.status(400).json({ ok: false, error: "Mahsulot soni noto'g'ri." });
        }

        const catalogPhone = PHONE_CATALOG.find((p) => p.id === phoneId);
        if (!catalogPhone) {
          return res.status(400).json({ ok: false, error: 'Tanlangan telefon katalogda topilmadi.' });
        }

        const storageOption =
          catalogPhone.storageOptions.find((s) => s.capacity === storage) ??
          catalogPhone.storageOptions[0];

        const colorOption =
          catalogPhone.colors.find((c) => c.name === colorName) ?? catalogPhone.colors[0];

        const unitPriceUzs = storageOption.priceUzs;
        const lineTotalUzs = unitPriceUzs * quantity;
        grandTotalUzs += lineTotalUzs;

        verifiedLines.push({
          title: `${catalogPhone.brand} ${catalogPhone.model}`,
          storage: storageOption.capacity,
          colorName: colorOption.name,
          quantity,
          unitPriceUzs,
          lineTotalUzs,
        });
      }

      const orderId = `TB-${Date.now().toString().slice(-6)}`;
      const createdAt = new Date().toLocaleString('uz-UZ', {
        timeZone: 'Asia/Tashkent',
        hour12: false,
      });

      const botToken = process.env.TELEGRAM_BOT_TOKEN?.trim();
      const chatId = process.env.TELEGRAM_CHAT_ID?.trim();
      let telegramSent = false;

      if (botToken && chatId) {
        const linesText = verifiedLines
          .map(
            (line, idx) =>
              `${idx + 1}. ${line.title} (${line.storage}, ${line.colorName}) × ${line.quantity} dona — ${formatUzs(line.lineTotalUzs)}`
          )
          .join('\n');

        const messageText = [
          `YANGI BUYURTMA #${orderId}`,
          `Sana: ${createdAt}`,
          '',
          'Mahsulotlar:',
          linesText,
          '',
          `Jami summa: ${formatUzs(grandTotalUzs)}`,
          `To'lov turi: ${PAYMENT_LABELS[paymentMethod]}`,
          '',
          `Mijoz: ${fullName}`,
          `Telefon: ${phone}`,
          `Hudud: ${city}`,
          `Manzil: ${address}`,
          note ? `Izoh: ${note}` : '',
        ]
          .filter(Boolean)
          .join('\n');

        try {
          const tgResp = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              chat_id: chatId,
              text: messageText,
            }),
            signal: AbortSignal.timeout(6000),
          });
          if (tgResp.ok) {
            telegramSent = true;
          } else {
            const errBody = await tgResp.text();
            console.error('Telegram API error:', tgResp.status, errBody);
          }
        } catch (tgErr) {
          console.error('Telegram request failed:', tgErr);
        }
      }

      return res.status(200).json({
        ok: true,
        orderId,
        totalUzs: grandTotalUzs,
        items: verifiedLines,
        telegramSent,
        message: 'Haridingiz muvaffaqiyatli amalga oshirildi!',
      });
    } catch (err) {
      console.error('Order endpoint error:', err);
      return res.status(500).json({
        ok: false,
        error: "Serverda kutilmagan xatolik yuz berdi. Qaytadan urinib ko'ring.",
      });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexHtml = path.join(distDir, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build not found');
      }
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`TexnoBozor server running on http://0.0.0.0:${port}`);
  });
}

startServer();
