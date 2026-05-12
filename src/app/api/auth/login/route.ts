import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
  createSessionToken,
  getSessionCookieName,
  validateCredentialInput,
  verifyCredentialsInDb,
} from "@/lib/auth";
import { createRateLimitKey, takeRateLimit, withRateLimitHeaders } from "@/lib/rate-limit";
import { getRuntimeConfig } from "@/lib/runtime-config";

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as
    | { email?: string; password?: string }
    | null;

  const email = body?.email ?? "";
  const password = body?.password ?? "";

  const runtime = getRuntimeConfig();
  if (runtime.rateLimitEnabled) {
    const authLimit = takeRateLimit({
      key: createRateLimitKey(request, "auth-login", email),
      limit: 10,
      windowMs: 15 * 60 * 1000,
    });

    if (!authLimit.ok) {
      return withRateLimitHeaders(
        NextResponse.json(
          { error: "Слишком много попыток входа. Подождите немного и попробуйте снова." },
          { status: 429 },
        ),
        authLimit,
      );
    }
  }

  const validation = validateCredentialInput(email, password);
  if (!validation.ok) {
    return NextResponse.json({ error: validation.message }, { status: 400 });
  }

  const user = await verifyCredentialsInDb(
    validation.normalizedEmail,
    validation.normalizedPassword,
  );

  if (!user) {
    return NextResponse.json({ error: "Неверный email или пароль." }, { status: 401 });
  }

  const cookieStore = await cookies();
  cookieStore.set(getSessionCookieName(), createSessionToken(user), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });

  return NextResponse.json({ ok: true });
}
