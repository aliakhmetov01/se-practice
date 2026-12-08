import { describe, it, expect } from 'vitest';
import {
  BOOKINGS,
  REASON_CODES,
  availabilityReason,
  checkAvailability,
  type AvailabilityRequest,
  type Booking,
} from './booking';
import { checkAvailabilityForm, parseDuration, parseTime, type AvailabilityForm } from './validate';

// The fixed data of README 3.1: now 09:00, B1 10:00-11:00, B2 14:00-15:00, not blocked unless stated.
const ORIGINAL_BOOKINGS = [
  { id: 'B1', start: 600, end: 660 },
  { id: 'B2', start: 840, end: 900 },
];

/** The page's form with the defaults of lab-report 3.3, overridden per case. */
const form = (over: Partial<AvailabilityForm> = {}): AvailabilityForm => ({
  start: '11:30',
  durationMinutes: '60',
  roomBlocked: false,
  now: '09:00',
  ...over,
});

const DURATION_MESSAGE = 'Enter a whole duration from 1 to 120 minutes.';

describe('Week 12: the shared contract, T1-T8 (README 3.5), through the page form', () => {
  it('T1 SC5: 11:30, 60 min is Available - available', () => {
    expect(checkAvailabilityForm(form({ start: '11:30', durationMinutes: '60' }))).toEqual({
      isAvailable: true,
      reasonCode: 'available',
      message: 'Room A-101 is available 11:30-12:30.',
    });
  });

  it('T2 SC3: 10:30, 60 min is Unavailable - overlap, naming B1', () => {
    expect(checkAvailabilityForm(form({ start: '10:30', durationMinutes: '60' }))).toEqual({
      isAvailable: false,
      reasonCode: 'overlap',
      message: 'Overlaps the booking 10:00-11:00.',
    });
  });

  it('T3 SC4: 11:30, 60 min, blocked = yes is Unavailable - room_blocked', () => {
    expect(checkAvailabilityForm(form({ start: '11:30', durationMinutes: '60', roomBlocked: true }))).toEqual({
      isAvailable: false,
      reasonCode: 'room_blocked',
      message: 'Room A-101 is blocked.',
    });
  });

  it('T4 SC2/SC6: 11:30, 0 min is a validation error - invalid_time', () => {
    expect(checkAvailabilityForm(form({ start: '11:30', durationMinutes: '0' }))).toEqual({
      isAvailable: false,
      reasonCode: 'invalid_time',
      message: DURATION_MESSAGE,
    });
  });

  it('T5 SC2: 11:30, 121 min is a validation error - too_long', () => {
    expect(checkAvailabilityForm(form({ start: '11:30', durationMinutes: '121' }))).toEqual({
      isAvailable: false,
      reasonCode: 'too_long',
      message: '121 minutes is too long: a booking can last at most 120 minutes. Choose 120 minutes or less, or split it into shorter bookings.',
    });
  });

  it('T6 SC1: 08:00, 30 min at 09:00 is a validation error - past_time', () => {
    expect(checkAvailabilityForm(form({ start: '08:00', durationMinutes: '30' }))).toEqual({
      isAvailable: false,
      reasonCode: 'past_time',
      message: 'Choose a start time later than now (09:00).',
    });
  });

  it('T7 SC3: 13:00, 60 min ends when B2 starts and is Available - available', () => {
    expect(checkAvailabilityForm(form({ start: '13:00', durationMinutes: '60' }))).toEqual({
      isAvailable: true,
      reasonCode: 'available',
      message: 'Room A-101 is available 13:00-14:00.',
    });
  });

  it('T8 SC5: after T1-T7 the bookings are still exactly B1 and B2 - unchanged', () => {
    const before = JSON.stringify(BOOKINGS);
    const cases: Partial<AvailabilityForm>[] = [
      { start: '11:30', durationMinutes: '60' },
      { start: '10:30', durationMinutes: '60' },
      { start: '11:30', durationMinutes: '60', roomBlocked: true },
      { start: '11:30', durationMinutes: '0' },
      { start: '11:30', durationMinutes: '121' },
      { start: '08:00', durationMinutes: '30' },
      { start: '13:00', durationMinutes: '60' },
    ];
    const codes = cases.map(c => checkAvailabilityForm(form(c)).reasonCode);
    expect(codes).toEqual(['available', 'overlap', 'room_blocked', 'invalid_time', 'too_long', 'past_time', 'available']);
    expect(BOOKINGS).toEqual(ORIGINAL_BOOKINGS);
    expect(JSON.stringify(BOOKINGS)).toBe(before);
    expect(Object.isFrozen(BOOKINGS)).toBe(true);
    expect(BOOKINGS.every(b => Object.isFrozen(b))).toBe(true);
  });
});

describe('Week 12: the rules run in the contract order (README 3.3)', () => {
  const request = (over: Partial<AvailabilityRequest> = {}): AvailabilityRequest => ({
    start: 690,
    durationMinutes: 60,
    roomBlocked: false,
    now: 540,
    bookings: BOOKINGS,
    ...over,
  });

  it('rule 1 before rule 2: a past start with 0 minutes is invalid_time', () => {
    expect(checkAvailability(request({ start: 480, durationMinutes: 0 })).reasonCode).toBe('invalid_time');
  });

  it('rule 1 before rule 3: 23:30 for 121 minutes ends after 24:00 and is invalid_time, not too_long', () => {
    const out = checkAvailability(request({ start: 1410, durationMinutes: 121 }));
    expect(out.reasonCode).toBe('invalid_time');
    expect(out.message).toBe('A booking starting at 23:30 must end by 24:00. Choose an earlier start or a shorter duration.');
  });

  it('rule 2 before rule 3: a past start of 121 minutes is past_time', () => {
    expect(checkAvailability(request({ start: 480, durationMinutes: 121 })).reasonCode).toBe('past_time');
  });

  it('rule 3 before rule 4: 121 minutes in a blocked room is too_long', () => {
    expect(checkAvailability(request({ durationMinutes: 121, roomBlocked: true })).reasonCode).toBe('too_long');
  });

  it('rule 4 before rule 5: an overlapping request in a blocked room is room_blocked', () => {
    expect(checkAvailability(request({ start: 630, roomBlocked: true })).reasonCode).toBe('room_blocked');
  });

  it('the six codes are the contract codes, in rule order', () => {
    expect(REASON_CODES).toEqual(['invalid_time', 'past_time', 'too_long', 'room_blocked', 'overlap', 'available']);
  });
});

describe('Week 12: boundaries', () => {
  const code = (over: Partial<AvailabilityForm>) => checkAvailabilityForm(form(over)).reasonCode;

  it('SC2: 1 and 120 minutes are allowed, 121 is too_long', () => {
    expect(code({ start: '11:30', durationMinutes: '1' })).toBe('available');
    expect(code({ start: '11:30', durationMinutes: '120' })).toBe('available');
    expect(code({ start: '11:30', durationMinutes: '121' })).toBe('too_long');
  });

  it('SC1: a start equal to now is past_time, one minute later is fine', () => {
    expect(code({ start: '09:00', durationMinutes: '30' })).toBe('past_time');
    expect(code({ start: '09:01', durationMinutes: '30' })).toBe('available');
  });

  it('SC3: touching B1 on either side is available, one minute into it is overlap', () => {
    expect(code({ start: '09:30', durationMinutes: '30' })).toBe('available'); // ends 10:00
    expect(code({ start: '11:00', durationMinutes: '30' })).toBe('available'); // starts 11:00
    expect(code({ start: '09:30', durationMinutes: '31' })).toBe('overlap');
    expect(code({ start: '10:59', durationMinutes: '30' })).toBe('overlap');
  });

  it('SC3: a request inside, around or equal to a booking overlaps, and the message names the booking hit', () => {
    expect(checkAvailabilityForm(form({ start: '14:15', durationMinutes: '30' })).message).toBe('Overlaps the booking 14:00-15:00.');
    expect(checkAvailabilityForm(form({ start: '13:30', durationMinutes: '120' })).message).toBe('Overlaps the booking 14:00-15:00.');
    expect(checkAvailabilityForm(form({ start: '10:00', durationMinutes: '60' })).message).toBe('Overlaps the booking 10:00-11:00.');
  });

  it('rule 1: ending exactly at 24:00 is allowed, one minute later is invalid_time', () => {
    expect(checkAvailabilityForm(form({ start: '22:00', durationMinutes: '120' }))).toEqual({
      isAvailable: true,
      reasonCode: 'available',
      message: 'Room A-101 is available 22:00-24:00.',
    });
    expect(code({ start: '23:00', durationMinutes: '61' })).toBe('invalid_time');
  });

  it('the current time is an input: at 12:00, 11:30 is past_time', () => {
    expect(code({ start: '11:30', now: '12:00' })).toBe('past_time');
  });
});

describe('Week 12: SC6, invalid input gets an understandable invalid_time message', () => {
  it.each([
    ['empty', ''],
    ['spaces only', '   '],
    ['non-numeric', 'abc'],
    ['negative', '-5'],
    ['fractional', '1.5'],
    ['markup', '<img src=x onerror=alert(1)>'],
    ['exponent notation', '1e2'],
    ['number with a unit', '60min'],
    ['too many digits to be a number', '9'.repeat(400)],
  ])('%s duration (%j) gives invalid_time and says what to enter', (_name, durationMinutes) => {
    const out = checkAvailabilityForm(form({ durationMinutes }));
    expect(out).toEqual({ isAvailable: false, reasonCode: 'invalid_time', message: DURATION_MESSAGE });
  });

  it('the message never repeats what was typed, so markup is never echoed back', () => {
    const out = checkAvailabilityForm(form({ durationMinutes: '<b>60</b>' }));
    expect(out.message).not.toMatch(/[<>]/);
  });

  it('surrounding spaces around a whole number are accepted', () => {
    expect(checkAvailabilityForm(form({ durationMinutes: ' 60 ' })).reasonCode).toBe('available');
  });

  it('an empty or malformed start or current time is invalid_time with its own sentence', () => {
    expect(checkAvailabilityForm(form({ start: '' }))).toEqual({
      isAvailable: false,
      reasonCode: 'invalid_time',
      message: 'Enter a start time as HH:MM, for example 11:30.',
    });
    expect(checkAvailabilityForm(form({ start: '25:00' })).reasonCode).toBe('invalid_time');
    expect(checkAvailabilityForm(form({ now: '9:00' }))).toEqual({
      isAvailable: false,
      reasonCode: 'invalid_time',
      message: 'Enter the current time as HH:MM, for example 09:00.',
    });
  });

  it('parseTime and parseDuration read only plain values', () => {
    expect(parseTime('00:00')).toBe(0);
    expect(parseTime('23:59')).toBe(1439);
    expect(parseTime('24:00')).toBeNull();
    expect(parseTime('11:30:00')).toBeNull();
    expect(parseDuration('060')).toBe(60);
    expect(parseDuration('-5')).toBe(-5);
    expect(parseDuration('0x3C')).toBeNull();
  });
});

describe('Week 12: SC5, a check never changes the bookings and gives one consistent decision', () => {
  it('a mutable copy of the bookings is left exactly as it was, in the same order', () => {
    const bookings: Booking[] = ORIGINAL_BOOKINGS.map(b => ({ ...b }));
    for (const start of [480, 600, 630, 690, 780, 840, 1380]) {
      for (const durationMinutes of [-1, 0, 1, 30, 60, 120, 121]) {
        checkAvailability({ start, durationMinutes, roomBlocked: false, now: 540, bookings });
      }
    }
    expect(bookings).toEqual(ORIGINAL_BOOKINGS);
  });

  it('over a grid of requests, isAvailable is true exactly when the code is available, and there is always a message', () => {
    for (let start = 0; start < 1440; start += 15) {
      for (const durationMinutes of [-30, 0, 0.5, 1, 30, 60, 90, 120, 121, 600]) {
        for (const roomBlocked of [false, true]) {
          const out = checkAvailability({ start, durationMinutes, roomBlocked, now: 540, bookings: BOOKINGS });
          expect(REASON_CODES).toContain(out.reasonCode);
          expect(out.isAvailable).toBe(out.reasonCode === 'available');
          expect(out.message.length).toBeGreaterThan(0);
        }
      }
    }
  });

  it('matches the README 3.3 table, written out independently here, for every request on a grid', () => {
    // A literal reading of the table, for whole-minute inputs, kept separate from booking.ts on purpose.
    const table = (start: number, d: number, blocked: boolean, now: number) => {
      const end = start + d;
      if (!Number.isInteger(d) || d <= 0 || end > 1440) return 'invalid_time';
      if (!(start > now)) return 'past_time';
      if (d > 120) return 'too_long';
      if (blocked) return 'room_blocked';
      if (ORIGINAL_BOOKINGS.some(b => start < b.end && end > b.start)) return 'overlap';
      return 'available';
    };
    for (let start = 0; start < 1440; start += 10) {
      for (const d of [-15, 0, 1, 20, 30, 60, 61, 119, 120, 121, 300]) {
        for (const blocked of [false, true]) {
          const got = checkAvailability({ start, durationMinutes: d, roomBlocked: blocked, now: 540, bookings: BOOKINGS });
          expect(got.reasonCode, `start ${start}, ${d} min, blocked ${blocked}`).toBe(table(start, d, blocked, 540));
          // The Week 10 start/end entry point (kept for the older tests) agrees with it too.
          expect(availabilityReason({ start, end: start + d, now: 540, blocked, bookings: BOOKINGS })).toBe(got.reasonCode);
        }
      }
    }
  });
});

describe('Week 13: the message for a request over 120 minutes (C3)', () => {
  it('C3: 121 minutes is too_long and says the limit, what was entered and what to do', () => {
    const out = checkAvailabilityForm(form({ start: '11:30', durationMinutes: '121' }));
    expect(out.isAvailable).toBe(false);
    expect(out.reasonCode).toBe('too_long');
    expect(out.message).toMatch(/^121 minutes is too long/);
    expect(out.message).toContain('at most 120 minutes');
    expect(out.message).toContain('Choose 120 minutes or less');
  });

  it('C3: the message names the duration that was entered, not a fixed 121', () => {
    const out = checkAvailabilityForm(form({ start: '11:30', durationMinutes: '180' }));
    expect(out.reasonCode).toBe('too_long');
    expect(out.message).toMatch(/^180 minutes is too long/);
  });

  it('C2: 120 minutes, the limit, is still available', () => {
    expect(checkAvailabilityForm(form({ start: '11:30', durationMinutes: '120' }))).toEqual({
      isAvailable: true,
      reasonCode: 'available',
      message: 'Room A-101 is available 11:30-13:30.',
    });
  });
});
