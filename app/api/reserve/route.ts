import { NextResponse } from "next/server";

interface ReserveBody {
  carName: string;
  fullName: string;
  email?: string;
  countryCode: string;
  phone: string;
  fullPhone: string;
  pickupDate: string;
  returnDate: string;
  pickupLocation: string;
  destination?: string;
  bookingPurpose?: "wedding" | "tourism" | "advertising";
  serviceDurationType?: "transfer" | "full_day";
  language?: string;
}

function escapeHtml(input: string): string {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function formatPurpose(purpose?: string): string | null {
  if (purpose === "wedding") return "Wedding / زفاف";
  if (purpose === "tourism") return "Tourism / سياحي";
  if (purpose === "advertising") return "Advertising / دعاية وإعلان";
  return null;
}

function formatServiceType(serviceType?: string): string | null {
  if (serviceType === "transfer") return "Single Transfer / توصيلة فقط";
  if (serviceType === "full_day") return "Full Day / اليوم كامل";
  return null;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Partial<ReserveBody>;

    if (
      !body.carName ||
      !body.fullName ||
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
    const purposeLabel = formatPurpose(body.bookingPurpose);
    const serviceLabel = formatServiceType(body.serviceDurationType);
    const summaryParts = [purposeLabel, serviceLabel].filter(Boolean).join(" • ");

    const waPrefill = encodeURIComponent(
      `Hello ${body.fullName}, thank you for contacting JOY Car Rental regarding ${body.carName}${
        summaryParts ? ` (${summaryParts})` : ""
      } from ${body.pickupDate} to ${body.returnDate}.`
    );
    const whatsappUrl = `https://wa.me/${cleanedPhone}?text=${waPrefill}`;

    const botToken = process.env.TELEGRAM_BOT_TOKEN;
    const chatId = process.env.TELEGRAM_CHAT_ID;

    if (!botToken || !chatId) {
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
      purposeLabel ? `<b>Purpose:</b> ${escapeHtml(purposeLabel)}` : null,
      serviceLabel ? `<b>Service Type:</b> ${escapeHtml(serviceLabel)}` : null,
      `<b>Client Name:</b> ${escapeHtml(body.fullName)}`,
      body.email ? `<b>Email:</b> ${escapeHtml(body.email)}` : null,
      `<b>Phone:</b> ${escapeHtml(body.fullPhone)}`,
      `<b>WhatsApp:</b> <a href="${whatsappUrl}">Chat on WhatsApp</a>`,
      ``,
      `<b>Dates:</b> ${escapeHtml(body.pickupDate)} → ${escapeHtml(body.returnDate)}`,
      `<b>Pick-up Location:</b> ${escapeHtml(body.pickupLocation)}`,
      body.destination
        ? `<b>Destination / Plan:</b> ${escapeHtml(body.destination)}`
        : null,
      body.language
        ? `<b>Language:</b> ${escapeHtml(body.language.toUpperCase())}`
        : null,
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
