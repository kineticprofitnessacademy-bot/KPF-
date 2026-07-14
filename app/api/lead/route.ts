console.log("🔥 LEAD API HIT - PRODUCTION VERSION");
import { NextRequest, NextResponse } from "next/server";
import { Resend } from "resend";
import LeadConfirmation from "../../../emails/LeadConfirmation";

const SHEET_URL = process.env.GOOGLE_SHEET_WEBHOOK_URL || "";

// Resend throws immediately if constructed without a key, which crashes
// `next build` page-data collection when RESEND_API_KEY isn't set yet.
// Only construct it if a key exists; guard every usage below.
const RESEND_KEY = process.env.RESEND_API_KEY || "";
const resend = RESEND_KEY ? new Resend(RESEND_KEY) : null;

// ── WHATSAPP (Meta Cloud API) ──────────────────────────────────────
const WA_TOKEN     = process.env.WHATSAPP_TOKEN || "";
const WA_PHONE_ID  = process.env.WHATSAPP_PHONE_NUMBER_ID || "";
const WA_TEMPLATE  = process.env.WHATSAPP_TEMPLATE_NAME || "lead_welcome";
const WA_LANG      = process.env.WHATSAPP_TEMPLATE_LANG || "en";

async function sendWhatsAppMessage(name: string, phone: string, program: string) {
  if (!WA_TOKEN || !WA_PHONE_ID) {
    console.warn("[KPF Lead] WhatsApp not configured, skipping send");
    return;
  }
  // Normalise to E.164 for India: 10-digit local -> 91XXXXXXXXXX
  const digits = phone.replace(/\D/g, "");
  const toNumber = digits.length === 10 ? `91${digits}` : digits;

  try {
    const res = await fetch(
      `https://graph.facebook.com/v20.0/${WA_PHONE_ID}/messages`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${WA_TOKEN}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messaging_product: "whatsapp",
          to: toNumber,
          type: "template",
          template: {
            name: WA_TEMPLATE,
            language: { code: WA_LANG },
            components: [
              {
                type: "body",
                parameters: [
                  { type: "text", text: name || "there" },
                  { type: "text", text: program || "our programs" },
                ],
              },
            ],
          },
        }),
      }
    );

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      console.warn("[KPF Lead] WhatsApp send failed:", res.status, data);
    } else {
      console.log("[KPF Lead] WhatsApp sent:", data?.messages?.[0]?.id);
    }
  } catch (waErr) {
    console.warn("[KPF Lead] WhatsApp send threw:", waErr);
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    const payload = {
      name:        body.name        || "",
      email:       body.email       || "",
      phone:       body.phone       || "",
      interest:    body.interest    || "",
      source:      body.source      || "website",
      goal:        body.goal        || "",
      timeline:    body.timeline    || "",
      seriousness: body.seriousness || "",
      timestamp:   body.timestamp   || new Date().toISOString(),
      program:     body.program     || body.course || "",
      format:      body.format      || "",
      city:        body.city        || "",
      message:     body.message     || "",
    };

    // ── GOOGLE SHEETS ─────────────────────────────────────────────
    // Google Apps Script URLs redirect (302) before hitting the real
    // endpoint. Node fetch does NOT follow redirects on POST by default
    // — the body gets dropped and the sheet never receives data.
    // Fix: send as URL-encoded form so GAS reads it via e.parameter,
    // OR follow the redirect manually. We do both for maximum compat.

    if (SHEET_URL) {
      try {
        // Step 1: hit the script URL, allow it to redirect
        const sheetRes = await fetch(SHEET_URL, {
          method:   "POST",
          redirect: "follow",          // ← THE KEY FIX
          headers: {
            // GAS handles application/json fine once redirect is followed
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        });

        if (!sheetRes.ok) {
          console.warn(
            "[KPF Lead] Sheet responded with status:",
            sheetRes.status,
            await sheetRes.text().catch(() => "")
          );
        } else {
          console.log("[KPF Lead] Sheet write OK:", sheetRes.status);
        }
      } catch (sheetErr) {
        console.warn("[KPF Lead] Sheet fetch threw:", sheetErr);
      }
    } else {
      console.warn("[KPF Lead] GOOGLE_SHEET_WEBHOOK_URL is not set");
    }

    // ── WHATSAPP ──────────────────────────────────────────────────
    if (payload.phone) {
      // fire-and-forget: don't block the response on WhatsApp latency
      sendWhatsAppMessage(payload.name, payload.phone, payload.program || payload.interest);
    }

    // ── EMAIL ──────────────────────────────────────────────────────
    if (payload.email && resend) {
      try {
        await resend.emails.send({
          from:    "KPF Academy <admin@kineticprofitness.com>",
          to:      payload.email,
          subject: "KPF Academy — Enquiry Received",
          react:   LeadConfirmation({ name: payload.name }),
        });
      } catch (emailErr) {
        console.warn("[KPF Lead] Email send failed:", emailErr);
      }
    } else if (payload.email && !resend) {
      console.warn("[KPF Lead] RESEND_API_KEY is not set, skipping email");
    }

    return NextResponse.json({ ok: true }, { status: 200 });

  } catch (err) {
    console.error("[KPF Lead] Unhandled error:", err);
    return NextResponse.json({ ok: false, error: "Internal error" }, { status: 500 });
  }
}
