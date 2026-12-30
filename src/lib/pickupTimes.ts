// Which times an order can be ready for. All times are Malaysia time.
import type { OrderItem } from './orderMenu';
import { outlets } from './siteData';
import {
  CLOSES_AT,
  OPENS_AT,
  formatClock,
  formatDayMonth,
  isClosedDate,
  localDateKey,
} from './whatsapp';

const LAST_PICKUP = CLOSES_AT - 30;
const SLOT_MINUTES = 30;
const LEAD_MINUTES = 30;
const SLOTS_SHOWN = 16;

export type TimeOption = {
  /** 'asap', or the day and minute, e.g. '2026-12-28 600'. Stays right past midnight. */
  value: string;
  /** 'Today, 12:30 PM' */
  label: string;
};

const asap: TimeOption = { value: 'asap', label: "As soon as it's ready" };

const minutesOf = (date: Date) => date.getHours() * 60 + date.getMinutes();

/** The next days the outlet is open, starting with today unless it is closed. */
function openDays(now: Date, count: number) {
  const days: { dateKey: string; name: string; isToday: boolean }[] = [];
  for (let offset = 0; days.length < count; offset += 1) {
    const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset);
    const dateKey = localDateKey(date);
    if (isClosedDate(dateKey)) continue;
    const name = ['Today', 'Tomorrow'][offset] ?? formatDayMonth(date);
    days.push({ dateKey, name, isToday: offset === 0 });
  }
  return days;
}

/** Every slot left on the next two open days, at least 30 minutes from now and not before `from`. */
function slotsFrom(now: Date, from: number) {
  const slots: TimeOption[] = [];
  const earliestToday = Math.ceil((minutesOf(now) + LEAD_MINUTES) / SLOT_MINUTES) * SLOT_MINUTES;

  for (const { dateKey, name, isToday } of openDays(now, 2)) {
    const start = isToday ? Math.max(from, earliestToday) : from;
    for (let minutes = start; minutes <= LAST_PICKUP; minutes += SLOT_MINUTES) {
      slots.push({ value: `${dateKey} ${minutes}`, label: `${name}, ${formatClock(minutes)}` });
    }
  }
  return slots;
}

/**
 * The times to offer for an order, the one that applies, and a line to explain
 * it when the usual choices are missing.
 *
 * `chosen` is what the visitor picked. When it no longer works, the first time
 * that does is selected instead. `now` is null until the page has hydrated.
 */
export function pickupTimes(now: Date | null, items: readonly OrderItem[], chosen: string) {
  if (!now) return { options: [asap], selected: asap, hint: '' };

  const lateItems = items.filter((item) => (item.availableFrom ?? OPENS_AT) > OPENS_AT);
  const from = Math.max(OPENS_AT, ...lateItems.map((item) => item.availableFrom ?? OPENS_AT));
  const minutes = minutesOf(now);

  const slots = slotsFrom(now, from);
  // A picked time stays listed even when it falls outside the usual window.
  const shown = slots.filter((slot, index) => index < SLOTS_SHOWN || slot.value === chosen);
  const closedToday = isClosedDate(localDateKey(now));
  const nextDay = openDays(now, 2).find((day) => !day.isToday)?.name ?? '';
  const doneToday = minutes > LAST_PICKUP;
  const asapWorks = !closedToday && minutes >= from && minutes <= LAST_PICKUP;
  const options = asapWorks ? [asap, ...shown] : shown;

  const match = options.find((option) => option.value === chosen);
  const selected = match ?? options[0];
  const slotMoved = !match && chosen !== asap.value;

  const usualSlots = lateItems.length ? slotsFrom(now, OPENS_AT) : slots;
  const lateItemsMatter =
    (!closedToday && minutes >= OPENS_AT && minutes < from) ||
    usualSlots.slice(0, SLOTS_SHOWN).some((slot, index) => slot.value !== slots[index].value);
  const movedByLateItems = slotMoved && usualSlots.some((slot) => slot.value === chosen);

  let hint = '';
  if (slotMoved && !movedByLateItems) {
    hint = "The time you picked is too close now, so we've put in the earliest one we can do.";
  } else if (!movedByLateItems && (closedToday || (doneToday && nextDay !== 'Tomorrow'))) {
    hint = `We're closed on ${outlets.kiaraBay.closure.days} for Chinese New Year, so times start ${
      nextDay === 'Tomorrow' ? 'tomorrow' : `on ${nextDay}`
    }.`;
  } else if (lateItemsMatter || movedByLateItems) {
    const names = new Set(lateItems.map((item) => item.name));
    const who = names.size === 1 ? `${lateItems[0].name} is` : 'Some of your picks are';
    const clock = formatClock(from).replace(':00 ', '');
    let effect = 'earlier times are off the list';
    if (movedByLateItems) effect = "we've moved your time";
    else if (asapWorks) effect = nextDay === 'Tomorrow' ? "tomorrow's times start there" : `times on ${nextDay} start there`;
    hint = `${who} only served from ${clock}, so ${effect}.`;
  } else if (minutes < OPENS_AT || minutes >= CLOSES_AT) {
    hint = "We're closed right now. Pick a time and we'll get it ready once we're open.";
  } else if (!asapWorks) {
    hint = "Today's last pickup has passed, so pick a time for tomorrow.";
  }

  return { options, selected, hint };
}
