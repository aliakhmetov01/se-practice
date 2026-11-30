// Input validation: rules R1-R3 of the contract (report section 2.3).
// Turns the raw form values into a clean request, or returns the first error status.

export const MIN_NAME = 2;
export const MAX_NAME = 40;
export const MIN_SEATS = 1;
export const MAX_SEATS = 4;

/**
 * @param {{name: unknown, event: unknown, seats: unknown}} raw  the values as typed
 * @param {Array<{code: string}>} events  the known events
 * @returns {{ok: true, request: {name: string, event: string, seats: number}} | {ok: false, status: string}}
 */
export function validateRequest(raw, events) {
  const name = String(raw.name ?? '').trim();
  // Count characters (code points), not UTF-16 units: one emoji is 1, not 2 (review finding 2).
  const nameLength = Array.from(name).length;
  if (nameLength < MIN_NAME || nameLength > MAX_NAME) {
    return { ok: false, status: 'invalid_name' };
  }

  const event = String(raw.event ?? '').trim();
  if (!events.some((e) => e.code === event)) {
    return { ok: false, status: 'unknown_event' };
  }

  // Digits only: Number() alone also accepts '0x2', '1e0', '+3' and '4.0' (review finding 1).
  const seatsText = String(raw.seats ?? '').trim();
  const seats = /^\d+$/.test(seatsText) ? Number(seatsText) : NaN;
  if (!Number.isInteger(seats) || seats < MIN_SEATS || seats > MAX_SEATS) {
    return { ok: false, status: 'invalid_seats' };
  }

  return { ok: true, request: { name, event, seats } };
}
