import { NextResponse } from "next/server";

interface ReserveBody {
  carName: string;
  fullName: string;
  email: string;
  countryCode: string;
  phone: string;
  fullPhone: string;
  pickupDate: string;
  returnDate: string;
  pickupLocation: string;
  destination: string;
  language?: string;
}

function escapeHtml(input: string): string {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Partial<ReserveBody>;

    if (
      !body.carName ||
      !body.fullName ||
      !body.email ||
      !body.fullPhone ||
      !body.pickupDate ||
      !body.returnDate ||
      !body.pickupLocation
    ) {
      return NextResponse.json(
        { error: "Missing required reservation fields." },
        { status: 400 }
      );
    }

    const cleanedPhone = body.fullPhone.replace(/[^\d]/g, "");
    const whatsappUrl = `https://wa.me/${cleanedPhone}`;

    const botToken = process.env.TELEGRAM_BOT_TOKEN;
    const chatId = process.env.TELEGRAM_CHAT_ID;

    if (!botToken || !chatId) {
      // Allow graceful completion when Telegram env vars are not yet configured
      return NextResponse.json({
        ok: true,
        telegramSent: false,
        whatsappUrl,
        note: "Telegram environment variables not configured.",
      });
    }

    const message = [
      `🚘 <b>NEW JOY CAR RENTAL INQUIRY</b>`,
      ``,
      `<b>Selected Car:</b> ${escapeHtml(body.carName)}`,
      `<b>Client Name:</b> ${escapeHtml(body.fullName)}`,
      `<b>Email:</b> ${escapeHtml(body.email)}`,
      `<b>Phone:</b> ${escapeHtml(body.fullPhone)}`,
      `<b>WhatsApp:</b> <a href="${whatsappUrl}">Chat on WhatsApp</a> (${whatsappUrl})`,
      ``,
      `<b>Dates:</b> ${escapeHtml(body.pickupDate)} → ${escapeHtml(body.returnDate)}`,
      `<b>Pick-up Location:</b> ${escapeHtml(body.pickupLocation)}`,
      body.destination
        ? `<b>Destination / Plan:</b> ${escapeHtml(body.destination)}`
        : null,
      body.language ? `<b>Language:</b> ${escapeHtml(body.language.toUpperCase())}` : null,
    ]
      .filter(Boolean)
      .join("\n");

    const telegramRes = await fetch(
      `https://api.telegram.org/bot${botToken}/sendMessage`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: chatId,
          text: message,
          parse_mode: "HTML",
          disable_web_page_preview: true,
        }),
      }
    );

    if (!telegramRes.ok) {
      const errText = await telegramRes.text();
      console.error("Telegram API error:", errText);
      return NextResponse.json(
        { ok: true, telegramSent: false, error: "Telegram delivery failed." },
        { status: 200 }
      );
    }

    return NextResponse.json({ ok: true, telegramSent: true, whatsappUrl });
  } catch (error) {
    console.error("Reserve API error:", error);
    return NextResponse.json(
      { error: "Failed to process reservation notification." },
      { status: 500 }
    );
  }
}
