import { randomInt, timingSafeEqual } from "node:crypto";

export const OTP_LENGTH = 6;
export const OTP_EXPIRES_MINUTES = 10;
export const OTP_MAX_ATTEMPTS = 5;
export const OTP_RESEND_COOLDOWN_SECONDS = 60;

export const generateOtp = (length = OTP_LENGTH) => {
  const max = 10 ** length;
  return randomInt(0, max).toString().padStart(length, "0");
};

export const getOtpExpiry = (minutes = OTP_EXPIRES_MINUTES) => {
  return new Date(Date.now() + minutes * 60 * 1000);
};

export const matchesOtp = (storedOtp: string, otp: string) => {
  const stored = Buffer.from(storedOtp);
  const provided = Buffer.from(otp);

  if (stored.length !== provided.length) {
    return false;
  }

  return timingSafeEqual(stored, provided);
};
