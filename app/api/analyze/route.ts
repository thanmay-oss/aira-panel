import { NextResponse } from "next/server";

export const runtime = "nodejs";

const MAX_BODY_LENGTH = 250_000;
const MAX_PARTICIPANTS = 25;

type AnalyzerRequest = {
  from?: string;
  to?: string[];
  cc?: string[];
  subject?: string;
  body?: string;
  conversation_id?: string;
  now?: string;
  thread_order?: "auto" | "newest_first" | "oldest_first";
};

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === "string");
}

function validatePayload(value: unknown): AnalyzerRequest | null {
  if (!value || typeof value !== "object") return null;
  const payload = value as AnalyzerRequest;
  if (typeof payload.from !== "string" || !payload.from.trim()) return null;
  if (!isStringArray(payload.to) || !isStringArray(payload.cc)) return null;
  if (typeof payload.subject !== "string" || typeof payload.body !== "string") return null;
  if (!payload.body.trim() || payload.body.length > MAX_BODY_LENGTH) return null;
  if (payload.to.length + payload.cc.length + 1 > MAX_PARTICIPANTS) return null;
  if (payload.thread_order && !["auto", "newest_first", "oldest_first"].includes(payload.thread_order)) {
    return null;
  }
  return payload;
}

export async function POST(request: Request) {
  let incoming: unknown;
  try {
    incoming = await request.json();
  } catch {
    return NextResponse.json({ detail: "Request body must be valid JSON." }, { status: 400 });
  }

  const payload = validatePayload(incoming);
  if (!payload) {
    return NextResponse.json(
      {
        detail:
          "From, To, CC, subject, and email body must use the expected types. " +
          "The body is required and at most 250,000 characters; at most 25 participants are supported.",
      },
      { status: 400 },
    );
  }

  const baseUrl = (process.env.AIRA_API_BASE_URL || "http://127.0.0.1:8000").replace(/\/$/, "");
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (process.env.AIRA_API_KEY) headers["X-API-Key"] = process.env.AIRA_API_KEY;

  try {
    const upstream = await fetch(`${baseUrl}/v1/analyze/text`, {
      method: "POST",
      headers,
      body: JSON.stringify({
        ...payload,
        text: payload.body,
        channel: "email",
        now: payload.now || new Date().toISOString(),
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(60_000),
    });

    const raw = await upstream.text();
    let responseBody: unknown;
    try {
      responseBody = raw ? JSON.parse(raw) : {};
    } catch {
      responseBody = { detail: "AIRA returned an invalid JSON response." };
    }

    if (!upstream.ok) {
      const detail =
        responseBody && typeof responseBody === "object" && "detail" in responseBody
          ? String((responseBody as { detail: unknown }).detail)
          : "AIRA could not analyze this email.";
      return NextResponse.json({ detail }, { status: upstream.status });
    }
    return NextResponse.json(responseBody, { status: 200 });
  } catch (error) {
    const timedOut = error instanceof Error && error.name === "TimeoutError";
    return NextResponse.json(
      { detail: timedOut ? "AIRA analysis timed out." : "AIRA analysis service is unavailable." },
      { status: 502 },
    );
  }
}
