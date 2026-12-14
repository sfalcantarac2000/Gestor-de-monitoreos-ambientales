import crypto from "crypto";

export const AUTH_SCRIPT_URL =
  process.env.AUTH_SCRIPT_URL?.trim() ||
  "https://script.google.com/macros/s/AKfycbzgB1TmdRWzBOXQbNQid1QCQj6yNbRpO6KgX4Kvf7jhfBCw7_Dt_zW-Gs4XNikq9s3U0w/exec";

export const SESSION_COOKIE_NAME = "mac01_session";
export const SESSION_MAX_AGE_SECONDS = 60 * 60 * 12; // 12 horas

export interface SessionUser {
  usuario: string;
  nombre?: string;
  rol?: string;
}

interface SessionPayload extends SessionUser {
  iat: number;
  exp: number;
}

function getSessionSecret(): string {
  const explicit = process.env.AUTH_SESSION_SECRET?.trim();
  if (explicit) return explicit;

  const fallbackSeed =
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() ||
    "mac01-gestor-monitoreos-ambientales";

  return crypto
    .createHash("sha256")
    .update(`mac01-session-key::${fallbackSeed}`)
    .digest("hex");
}

function signPayload(encodedPayload: string): string {
  return crypto
    .createHmac("sha256", getSessionSecret())
    .update(encodedPayload)
    .digest("base64url");
}

export function createSessionToken(user: SessionUser): string {
  const now = Math.floor(Date.now() / 1000);
  const payload: SessionPayload = {
    usuario: user.usuario,
    ...(user.nombre ? { nombre: user.nombre } : {}),
    ...(user.rol ? { rol: user.rol } : {}),
    iat: now,
    exp: now + SESSION_MAX_AGE_SECONDS,
  };

  const encodedPayload = Buffer.from(JSON.stringify(payload), "utf8").toString(
    "base64url"
  );
  const signature = signPayload(encodedPayload);
  return `${encodedPayload}.${signature}`;
}

export function verifySessionToken(token: string | undefined): SessionUser | null {
  if (!token) return null;

  const parts = token.split(".");
  if (parts.length !== 2) return null;

  const [encodedPayload, providedSig] = parts;
  if (!encodedPayload || !providedSig) return null;

  const expectedSig = signPayload(encodedPayload);
  const providedBuf = Buffer.from(providedSig, "utf8");
  const expectedBuf = Buffer.from(expectedSig, "utf8");

  if (
    providedBuf.length !== expectedBuf.length ||
    !crypto.timingSafeEqual(providedBuf, expectedBuf)
  ) {
    return null;
  }

  try {
    const raw = Buffer.from(encodedPayload, "base64url").toString("utf8");
    const parsed = JSON.parse(raw) as Partial<SessionPayload>;

    if (!parsed.usuario || typeof parsed.usuario !== "string") return null;
    if (typeof parsed.exp !== "number") return null;

    const now = Math.floor(Date.now() / 1000);
    if (parsed.exp <= now) return null;

    return {
      usuario: parsed.usuario,
      ...(typeof parsed.nombre === "string" && parsed.nombre
        ? { nombre: parsed.nombre }
        : {}),
      ...(typeof parsed.rol === "string" && parsed.rol
        ? { rol: parsed.rol }
        : {}),
    };
  } catch {
    return null;
  }
}
