// Input validation: turns the raw form text into the numbers the booking rules take.
//
// This file decides only whether the text can be read at all (a time as HH:MM, a duration as a plain
// number). Anything it cannot read is rule 1, invalid_time. Whether a readable number is allowed
// (a fraction, 0, a negative, 121, an end after 24:00) is decided by the rules in booking.ts, so the
// rules can be tested without a form and the page cannot bypass them.

import {
  BOOKINGS,
  checkAvailability,
  resultFor,
  type AvailabilityRequest,
  type AvailabilityResult,
  type Booking,
  type InvalidTimeProblem,
} from './booking';

/** The page's inputs exactly as the controls hold them (README 3.2 field names). */
export interface AvailabilityForm {
  /** From <input type="time">: "HH:MM", or "" when not filled in. */
  start: string;
  /** From a text box, so anything can be typed: "60", "", "abc", "-5", "1.5", "<b>60</b>". */
  durationMinutes: string;
  roomBlocked: boolean;
  /** From <input type="time">: "HH:MM", or "" when not filled in. */
  now: string;
}

export type FormCheck =
  | { ok: true; request: AvailabilityRequest }
  | { ok: false; problem: Exclude<InvalidTimeProblem, 'day_end'> };

const TIME = /^([01]\d|2[0-3]):([0-5]\d)$/;
/** A plain decimal number, optionally negative: the rules then reject fractions and values <= 0. */
const NUMBER = /^-?\d+(?:\.\d+)?$/;

/** "HH:MM" (00:00-23:59) to minutes since 00:00, or null if it is not exactly that. */
export function parseTime(raw: string): number | null {
  const m = TIME.exec(raw.trim());
  return m ? Number(m[1]) * 60 + Number(m[2]) : null;
}

/** A typed duration to a number, or null if it is not a plain number (empty, letters, markup, 1e2). */
export function parseDuration(raw: string): number | null {
  const text = raw.trim();
  return NUMBER.test(text) ? Number(text) : null;
}

/** Reads the form; never throws and never touches the bookings. */
export function validateForm(form: AvailabilityForm, bookings: readonly Booking[] = BOOKINGS): FormCheck {
  const durationMinutes = parseDuration(form.durationMinutes);
  if (durationMinutes === null) return { ok: false, problem: 'duration' };
  const start = parseTime(form.start);
  if (start === null) return { ok: false, problem: 'start' };
  const now = parseTime(form.now);
  if (now === null) return { ok: false, problem: 'now' };
  return { ok: true, request: { start, durationMinutes, roomBlocked: form.roomBlocked, now, bookings } };
}

/** The whole check the page runs: read the form, then apply the rules. Pure. */
export function checkAvailabilityForm(form: AvailabilityForm, bookings: readonly Booking[] = BOOKINGS): AvailabilityResult {
  const read = validateForm(form, bookings);
  return read.ok ? checkAvailability(read.request) : resultFor({ reasonCode: 'invalid_time', problem: read.problem });
}
