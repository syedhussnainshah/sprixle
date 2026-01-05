// src/lib/referrals/capture.ts
import { cookies } from 'next/headers';

const REFERRAL_COOKIE_NAME = 'referral_code';
const REFERRAL_COOKIE_MAX_AGE = 30 * 24 * 60 * 60; // 30 days

/**
 * Captures referral code from URL and stores in cookie
 * Call this on signup page load
 */
export async function captureReferralCode(referralCode: string): Promise<void> {
  if (!referralCode) return;

  const cookieStore = await cookies();
  cookieStore.set(REFERRAL_COOKIE_NAME, referralCode, {
    maxAge: REFERRAL_COOKIE_MAX_AGE,
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax'
  });
}

/**
 * Gets stored referral code from cookie
 */
export async function getStoredReferralCode(): Promise<string | null> {
  const cookieStore = await cookies();
  return cookieStore.get(REFERRAL_COOKIE_NAME)?.value || null;
}

/**
 * Clears referral code cookie
 */
export async function clearReferralCode(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(REFERRAL_COOKIE_NAME);
}