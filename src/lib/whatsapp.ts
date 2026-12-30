import { outlets } from './siteData';

/** wa.me link to the Kiara Bay WhatsApp (+60 16-610 2688) with a prefilled message. */
export function kiaraBayWhatsAppUrl(message: string) {
  return `${outlets.kiaraBay.whatsappUrl}?text=${encodeURIComponent(message)}`;
}

export function formatRinggit(value: number) {
  return `RM${value.toFixed(2)}`;
}

const pad = (value: number) => String(value).padStart(2, '0');

/** Minutes after midnight to "7:30 PM". */
export function formatClock(minutes: number) {
  const hours24 = Math.floor(minutes / 60);
  const mins = minutes % 60;
  const suffix = hours24 >= 12 ? 'PM' : 'AM';
  const hours12 = hours24 % 12 === 0 ? 12 : hours24 % 12;
  return `${hours12}:${pad(mins)} ${suffix}`;
}

const MALAYSIA_OFFSET_MS = 8 * 60 * 60 * 1000; // UTC+8 all year, no daylight saving.

/**
 * The time at the outlet, whatever the visitor's device is set to. The clock
 * and date live in the local fields (getHours, getDate), so it works with the
 * helpers below. Don't use getTime or toISOString on it.
 */
export function malaysiaNow() {
  const shifted = new Date(Date.now() + MALAYSIA_OFFSET_MS);
  return new Date(
    shifted.getUTCFullYear(),
    shifted.getUTCMonth(),
    shifted.getUTCDate(),
    shifted.getUTCHours(),
    shifted.getUTCMinutes(),
  );
}

/** Local calendar date as YYYY-MM-DD (never toISOString, which is UTC). */
export function localDateKey(date: Date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function dateFromKey(key: string) {
  const [year, month, day] = key.split('-').map(Number);
  return new Date(year, month - 1, day);
}

export function formatLongDate(date: Date) {
  return date.toLocaleDateString('en-MY', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

/** "Sun, 7 Feb" */
export function formatDayMonth(date: Date) {
  return date.toLocaleDateString('en-MY', { weekday: 'short', day: 'numeric', month: 'short' });
}

/** Opening hours as minutes after midnight. Open everyday, 8AM to 10PM. */
export const OPENS_AT = 8 * 60;
export const CLOSES_AT = 22 * 60;

/** True on the full days the outlet is closed, for a YYYY-MM-DD key. */
export function isClosedDate(dateKey: string) {
  return (outlets.kiaraBay.closure.dates as readonly string[]).includes(dateKey);
}
