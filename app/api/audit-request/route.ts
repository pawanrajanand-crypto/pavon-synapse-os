import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { scrubFreeTextPhiInBrowser } from "@/lib/phi-safe-harbor-scrubber";
import { checkRateLimit } from "@/lib/rate-limit";

const NO_STORE_HEADERS = {
  "Cache-Control": "no-store, no-cache, must-revalidate, private",
  Pragma: "no-cache",
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface AuditRequestPayload {
  name: string;
  email: string;
  organization: string;
  orgType: string;
  ehr: string;
  monthlyVolume: string;
  primaryPain: string;
  planInterest: string;
  source: string;
  notes: string;
  phiRedactionsApplied: number;
  referenceId: string;
  submittedAt: string;
}

function cleanField(value: unknown, maxLen: number, fallback = ""): string {
  if (typeof value !== "string") return fallback;
  return value.trim().slice(0, maxLen);
}

function isAllowedWebhookUrl(raw: string): boolean {
  try {
    const parsed = new URL(raw);
    if (parsed.protocol === "https:") return true;
    return (
      parsed.protocol === "http:" &&
      (parsed.hostname === "localhost" || parsed.hostname === "127.0.0.1")
    );
  } catch {
    return false;
  }
}

async function deliverToSupabase(lead: AuditRequestPayload): Promise<boolean> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) return false;

  try {
    const admin = createClient(url, serviceKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { error } = await admin.from("audit_requests").insert({
      reference_id: lead.referenceId,
      name: lead.name,
      email: lead.email,
      organization: lead.organization,
      org_type: lead.orgType,
      ehr: lead.ehr,
      monthly_volume: lead.monthlyVolume,
      primary_pain: lead.primaryPain,
      plan_interest: lead.planInterest || null,
      source: lead.source,
      notes_scrubbed: lead.notes || null,
      phi_redactions_applied: lead.phiRedactionsApplied,
    });
    return !error;
  } catch {
    return false;
  }
}

async function deliverToWebhook(lead: AuditRequestPayload): Promise<boolean> {
  const webhookUrl = (process.env.AUDIT_LEAD_WEBHOOK_URL || "").trim();
  if (!webhookUrl || !isAllowedWebhookUrl(webhookUrl)) return false;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5000);
  try {
    const res = await fetch(webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        event: "pavon.audit_request.created",
        text: `[PavON Audit ${lead.referenceId}] ${lead.name} (${lead.organization}) — ${lead.planInterest || lead.orgType} · ${lead.monthlyVolume} · ${lead.email}`,
        lead,
      }),
      signal: controller.signal,
    });
    return res.ok;
  } catch {
    return false;
  } finally {
    clearTimeout(timeout);
  }
}

async function deliverToResend(lead: AuditRequestPayload): Promise<boolean> {
  const apiKey = (process.env.RESEND_API_KEY || "").trim();
  const toEmail = (process.env.AUDIT_NOTIFICATION_EMAIL || "").trim();
  if (!apiKey || !toEmail || !EMAIL_RE.test(toEmail)) return false;

  const fromEmail =
    (process.env.RESEND_FROM_EMAIL || "").trim() || "PavON Control Room <onboarding@resend.dev>";

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5000);
  try {
    const lines = [
      `Reference ID: ${lead.referenceId}`,
      `Name: ${lead.name}`,
      `Work Email: ${lead.email}`,
      `Organization: ${lead.organization}`,
      `Org Type: ${lead.orgType}`,
      `Plan Interest: ${lead.planInterest || "Free De-Identified 835 Audit"}`,
      `Primary EHR/PM: ${lead.ehr}`,
      `Monthly Volume: ${lead.monthlyVolume}`,
      `#1 Bottleneck: ${lead.primaryPain}`,
      `CTA Source: ${lead.source}`,
      `PHI Scrub Redactions Applied: ${lead.phiRedactionsApplied}`,
      `Submitted (UTC): ${lead.submittedAt}`,
      "",
      `Notes (Safe Harbor Scrubbed):`,
      lead.notes || "(none)",
    ];

    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [toEmail],
        reply_to: lead.email,
        subject: `[PavON Audit ${lead.referenceId}] ${lead.organization} — ${lead.planInterest || "835 Leakage Audit"}`,
        text: lines.join("\n"),
      }),
      signal: controller.signal,
    });
    return res.ok;
  } catch {
    return false;
  } finally {
    clearTimeout(timeout);
  }
}

export async function POST(request: Request) {
  const rl = checkRateLimit({
    request,
    bucket: "audit-request",
    limit: 8,
    windowMs: 15 * 60 * 1000,
  });
  if (!rl.ok) {
    return NextResponse.json(
      { ok: false, error: "Too many audit requests. Please wait a few minutes and try again." },
      {
        status: 429,
        headers: { ...NO_STORE_HEADERS, "Retry-After": String(rl.retryAfterSec) },
      }
    );
  }

  let body: Record<string, unknown>;
  try {
    const parsed = await request.json();
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return NextResponse.json(
        { ok: false, error: "Request body must be a JSON object." },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }
    body = parsed as Record<string, unknown>;
  } catch {
    return NextResponse.json(
      { ok: false, error: "Request body must be valid JSON." },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  // Honeypot field: silently acknowledge bots without sending notifications
  if (typeof body.botField === "string" && body.botField.trim().length > 0) {
    return NextResponse.json(
      { ok: true, referenceId: "DCR-IGNORED", deliveredVia: [] },
      { status: 200, headers: NO_STORE_HEADERS }
    );
  }

  const name = cleanField(body.name, 120);
  const email = cleanField(body.email, 180).toLowerCase();
  const organization = cleanField(body.organization, 160);

  if (!name) {
    return NextResponse.json(
      { ok: false, error: "Please enter your name." },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }
  if (!email || !EMAIL_RE.test(email)) {
    return NextResponse.json(
      { ok: false, error: "Please enter a valid work email address." },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }
  if (!organization) {
    return NextResponse.json(
      { ok: false, error: "Please enter your organization or billing company." },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  // Defense-in-depth Safe Harbor PHI scrub on free-text notes before any persistence/notification
  const rawNotes = cleanField(body.notes, 2000);
  const scrub = rawNotes
    ? scrubFreeTextPhiInBrowser(rawNotes)
    : { scrubbedText: "", redactions: 0 };

  const refHex = crypto.randomBytes(4).toString("hex").toUpperCase();
  const lead: AuditRequestPayload = {
    name,
    email,
    organization,
    orgType: cleanField(body.orgType, 120, "Medical Billing Company (RCM BPO)"),
    ehr: cleanField(body.ehr, 120, "Not specified"),
    monthlyVolume: cleanField(body.monthlyVolume, 120, "Not specified"),
    primaryPain: cleanField(body.primaryPain, 160, "General 835 Leakage"),
    planInterest: cleanField(body.planInterest, 160),
    source: cleanField(body.source, 160, "Direct Request"),
    notes: scrub.scrubbedText,
    phiRedactionsApplied: scrub.redactions,
    referenceId: `DCR-AUD-${refHex}`,
    submittedAt: new Date().toISOString(),
  };

  const [savedSupabase, sentWebhook, sentResend] = await Promise.all([
    deliverToSupabase(lead),
    deliverToWebhook(lead),
    deliverToResend(lead),
  ]);

  const deliveredVia: string[] = [];
  if (savedSupabase) deliveredVia.push("supabase");
  if (sentWebhook) deliveredVia.push("webhook");
  if (sentResend) deliveredVia.push("resend");

  return NextResponse.json(
    {
      ok: true,
      referenceId: lead.referenceId,
      deliveredVia,
      safeHarborScrubbed: true,
      phiRedactionsApplied: lead.phiRedactionsApplied,
    },
    { status: 200, headers: NO_STORE_HEADERS }
  );
}
