import { env } from "@/config/env.js";
import type { CookieOptions } from "express";

const MS_PER_UNIT: Record<string, number> = {
  milliseconds: 1,
  millisecond: 1,
  msecs: 1,
  msec: 1,
  ms: 1,
  seconds: 1000,
  second: 1000,
  secs: 1000,
  sec: 1000,
  s: 1000,
  minutes: 60_000,
  minute: 60_000,
  mins: 60_000,
  min: 60_000,
  m: 60_000,
  hours: 3_600_000,
  hour: 3_600_000,
  hrs: 3_600_000,
  hr: 3_600_000,
  h: 3_600_000,
  days: 86_400_000,
  day: 86_400_000,
  d: 86_400_000,
  weeks: 604_800_000,
  week: 604_800_000,
  w: 604_800_000,
  years: 31_536_000_000,
  year: 31_536_000_000,
  yrs: 31_536_000_000,
  yr: 31_536_000_000,
  y: 31_536_000_000,
};

const durationToMs = (value: string) => {
  const match = /^(\d+)\s*([a-z]+)$/i.exec(value.trim());
  const amount = match?.[1];
  const unit = match?.[2]?.toLowerCase();
  const unitMs = unit ? MS_PER_UNIT[unit] : undefined;

  if (!amount || unitMs === undefined) {
    throw new Error(`Invalid duration: ${value}`);
  }

  return Number(amount) * unitMs;
};

const isProduction = env.NODE_ENV === "production";

export const ACCESS_TOKEN_COOKIE = "accessToken";

export const accessTokenCookieOptions: CookieOptions = {
  httpOnly: true,
  secure: isProduction,
  sameSite: isProduction ? "none" : "lax",
  path: "/",
  maxAge: durationToMs(env.JWT_ACCESS_EXPIRE),
};
