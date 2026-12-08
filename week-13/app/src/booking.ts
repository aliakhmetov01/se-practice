// The deterministic booking rules of the Week 12 contract (README section 3).
//
// Everything in this file is pure: no clock, no network, no React, no randomness. A check reads the
// bookings and never writes them. The page (App.tsx) only displays what these functions return, and
// the raw form text is turned into numbers in validate.ts before it reaches the rules.

/** A booking as minutes since 00:00 of the same day; the end is exclusive. */
export interface Booking {
  readonly id?: string;
  readonly start: number;
  readonly end: number;
}

/** Why a request is or is not bookable. Spelled exactly like this everywhere (README 3.2-3.3). */
export type ReasonCode = 'invalid_time' | 'past_time' | 'too_long' | 'room_blocked' | 'overlap' | 'available';

/** The six codes in rule order (README 3.3). */
export const REASON_CODES: readonly ReasonCode[] = [
  'invalid_time',
  'past_time',
  'too_long',
  'room_blocked',
  'overlap',
  'available',
];

// --------------------------------------------------------------------------- the fixed data (README 3.1)

/** The one fictional room. */
export const ROOM_NAME = 'Room A-101';
export const MAX_DURATION_MINUTES = 120;
/** 24:00 as minutes: a booking may end exactly here, never after. */
export const DAY_END = 24 * 60;

/** B1 10:00-11:00 and B2 14:00-15:00. Frozen, so no check (or anything else) can change them. */
export const BOOKINGS: readonly Booking[] = Object.freeze([
  Object.freeze({ id: 'B1', start: 10 * 60, end: 11 * 60 }),
  Object.freeze({ id: 'B2', start: 14 * 60, end: 15 * 60 }),
]);

const pad = (n: number) => String(n).padStart(2, '0');

/** Minutes since 00:00 as "HH:MM" (1440 gives "24:00"). */
export const formatTime = (minutes: number): string => `${pad(Math.floor(minutes / 60))}:${pad(minutes % 60)}`;

// --------------------------------------------------------------------------- the rules (README 3.3)

/** The contract inputs (README 3.2), with start and now already parsed to minutes since 00:00. */
export interface AvailabilityRequest {
  start: number;
  durationMinutes: number;
  roomBlocked: boolean;
  now: number;
  bookings: readonly Booking[];
}

/** The contract outputs (README 3.2). */
export interface AvailabilityResult {
  isAvailable: boolean;
  reasonCode: ReasonCode;
  message: string;
}

/** Which part of rule 1 failed, so the message can say what to fix. The code stays invalid_time. */
export type InvalidTimeProblem = 'start' | 'now' | 'duration' | 'day_end';

/** The first rule that decides a request, with the details its message needs. */
export type Decision =
  | { reasonCode: 'invalid_time'; problem: Exclude<InvalidTimeProblem, 'day_end'> }
  | { reasonCode: 'invalid_time'; problem: 'day_end'; start: number }
  | { reasonCode: 'past_time'; now: number }
  | { reasonCode: 'too_long'; durationMinutes: number }
  | { reasonCode: 'room_blocked' }
  | { reasonCode: 'overlap'; booking: Booking }
  | { reasonCode: 'available'; start: number; end: number };

const isMinuteOfDay = (m: number) => Number.isInteger(m) && m >= 0 && m < DAY_END;

/**
 * The five rules in the contract's fixed order; the first one that applies decides.
 * Pure: reads the bookings, never changes them.
 */
export function decide({ start, durationMinutes, roomBlocked, now, bookings }: AvailabilityRequest): Decision {
  // Rule 1 - invalid_time: a start or current time outside the day, a duration that is not a whole
  // number or is 0 or less, or an end after 24:00.
  if (!isMinuteOfDay(start)) return { reasonCode: 'invalid_time', problem: 'start' };
  if (!isMinuteOfDay(now)) return { reasonCode: 'invalid_time', problem: 'now' };
  if (!Number.isInteger(durationMinutes) || durationMinutes <= 0) return { reasonCode: 'invalid_time', problem: 'duration' };
  const end = start + durationMinutes;
  if (end > DAY_END) return { reasonCode: 'invalid_time', problem: 'day_end', start };

  // Rule 2 - past_time: the start is not after the current time (SC1).
  if (!(start > now)) return { reasonCode: 'past_time', now };

  // Rule 3 - too_long: more than 120 minutes (SC2).
  if (durationMinutes > MAX_DURATION_MINUTES) return { reasonCode: 'too_long', durationMinutes };

  // Rule 4 - room_blocked (SC4).
  if (roomBlocked) return { reasonCode: 'room_blocked' };

  // Rule 5 - overlap (SC3): start < booking.end and end > booking.start. Touching is not overlapping.
  const hit = bookings.find(b => start < b.end && end > b.start);
  if (hit) return { reasonCode: 'overlap', booking: hit };

  // Rule 6 - none of the above.
  return { reasonCode: 'available', start, end };
}

function invalidTimeMessage(decision: Extract<Decision, { reasonCode: 'invalid_time' }>): string {
  switch (decision.problem) {
    case 'start':
      return 'Enter a start time as HH:MM, for example 11:30.';
    case 'now':
      return 'Enter the current time as HH:MM, for example 09:00.';
    case 'duration':
      return 'Enter a whole duration from 1 to 120 minutes.';
    case 'day_end':
      return `A booking starting at ${formatTime(decision.start)} must end by 24:00. Choose an earlier start or a shorter duration.`;
  }
}

/** The sentence the student sees for a decision (SC6: says what happened and what to enter). */
export function messageFor(decision: Decision): string {
  switch (decision.reasonCode) {
    case 'invalid_time':
      return invalidTimeMessage(decision);
    case 'past_time':
      return `Choose a start time later than now (${formatTime(decision.now)}).`;
    case 'too_long':
      return `${decision.durationMinutes} minutes is too long: a booking can last at most ${MAX_DURATION_MINUTES} minutes. Choose ${MAX_DURATION_MINUTES} minutes or less, or split it into shorter bookings.`;
    case 'room_blocked':
      return `${ROOM_NAME} is blocked.`;
    case 'overlap':
      return `Overlaps the booking ${formatTime(decision.booking.start)}-${formatTime(decision.booking.end)}.`;
    case 'available':
      return `${ROOM_NAME} is available ${formatTime(decision.start)}-${formatTime(decision.end)}.`;
  }
}

/** The three contract outputs for a decision. */
export function resultFor(decision: Decision): AvailabilityResult {
  return { isAvailable: decision.reasonCode === 'available', reasonCode: decision.reasonCode, message: messageFor(decision) };
}

/** The contract's check: isAvailable, reasonCode and message for a parsed request. Pure. */
export function checkAvailability(request: AvailabilityRequest): AvailabilityResult {
  return resultFor(decide(request));
}

// --------------------------------------------------------------------------- Week 8-11 API (start + end)
// Kept so the existing tests (booking.test.ts, explain.test.ts) run unchanged. It delegates to the
// same rules: end - start is the duration. The page no longer uses checkRequest/checkRequestWithReason.

export interface CanBookParams {
  start: number;
  end: number;
  now: number;
  blocked: boolean;
  bookings: readonly Booking[];
}

/** The reason code for a start/end request, from the same rules as checkAvailability. */
export function availabilityReason({ start, end, now, blocked, bookings }: CanBookParams): ReasonCode {
  return decide({ start, durationMinutes: end - start, now, roomBlocked: blocked, bookings }).reasonCode;
}

/** True only when the rules say available. */
export function canBook(params: CanBookParams): boolean {
  return availabilityReason(params) === 'available';
}

/** Raw Week 10 form values ("HH:MM" strings with an end). */
export interface CheckRequestParams {
  now: string;
  start: string;
  end: string;
  endOfDay: boolean;
  blocked: boolean;
  bookings: readonly Booking[];
}

/** Exactly one of: an error message (result null) or a verdict (error ''). */
export interface CheckOutcome {
  error: string;
  result: boolean | null;
}

const toMinutes = (value: string): number => {
  const [h, m] = value.split(':').map(Number);
  return h * 60 + m;
};

/** A CheckOutcome plus the deterministic reason code (null whenever result is null). */
export interface ReasonOutcome extends CheckOutcome {
  reasonCode: ReasonCode | null;
}

/** Week 10: validates start/end form values, then applies the rules. Never mutates bookings. */
export function checkRequestWithReason({ now, start, end, endOfDay, blocked, bookings }: CheckRequestParams): ReasonOutcome {
  if (!start || !now || (!end && !endOfDay)) {
    return { error: 'Fill in the current time, the start and the end.', result: null, reasonCode: null };
  }
  const s = toMinutes(start);
  const e = endOfDay ? DAY_END : toMinutes(end);
  if (!(s < e)) {
    return { error: 'The end time must be after the start time.', result: null, reasonCode: null };
  }
  const request = { start: s, end: e, now: toMinutes(now), blocked, bookings };
  return { error: '', result: canBook(request), reasonCode: availabilityReason(request) };
}

/** Week 10: validates start/end form values, then applies canBook. Unchanged shape. */
export function checkRequest(params: CheckRequestParams): CheckOutcome {
  const { error, result } = checkRequestWithReason(params);
  return { error, result };
}
