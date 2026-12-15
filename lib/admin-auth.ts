import crypto from "crypto";
import { cookies } from "next/headers";

export const ADMIN_COOKIE_NAME = "pitchsync_admin_session";

function deriveExpectedToken(password: string): string {
  return crypto
    .createHmac("sha256", password)
    .update("pitchsync:admin:guides:v1")
    .digest("hex");
}

function timingSafeEqualString(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function getConfiguredAdminPassword(): string | null {
  const raw = process.env.ADMIN_PASSWORD?.trim();
  return raw && raw.length > 0 ? raw : null;
}

export function verifyAdminPassword(inputPassword: string): boolean {
  const configured = getConfiguredAdminPassword();
  if (!configured) return false;
  return timingSafeEqualString(inputPassword.trim(), configured);
}

export function createAdminSessionToken(): string | null {
  const configured = getConfiguredAdminPassword();
  if (!configured) return null;
  return deriveExpectedToken(configured);
}

export async function isAdminAuthenticated(): Promise<boolean> {
  const configured = getConfiguredAdminPassword();
  if (!configured) return false;

  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  if (!token) return false;

  const expected = deriveExpectedToken(configured);
  return timingSafeEqualString(token, expected);
}
