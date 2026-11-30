// Core logic: rules R4-R6 of the contract (report section 2.3).
// Pure functions: the store is passed in and a new store is returned; nothing is mutated.

import { validateRequest } from './validate.js';

export function createStore(events, reservations) {
  return { events, reservations: [...reservations] };
}

export function seatsLeft(store, eventCode) {
  const event = store.events.find((e) => e.code === eventCode);
  if (!event) return null;
  const taken = store.reservations
    .filter((r) => r.event === eventCode)
    .reduce((sum, r) => sum + r.seats, 0);
  return event.capacity - taken;
}

function sameName(a, b) {
  return a.trim().toLowerCase() === b.trim().toLowerCase();
}

/**
 * Decide one reservation request.
 * @returns {{status: string, store: object, request?: object, event?: object, seatsLeft: number|null}}
 */
export function reserve(store, raw) {
  const checked = validateRequest(raw, store.events);
  const eventCode = String(raw.event ?? '').trim();
  const event = store.events.find((e) => e.code === eventCode);

  if (!checked.ok) {
    return { status: checked.status, store, event, seatsLeft: seatsLeft(store, eventCode) };
  }

  const { request } = checked;
  const left = seatsLeft(store, request.event);

  if (store.reservations.some((r) => r.event === request.event && sameName(r.name, request.name))) {
    return { status: 'duplicate', store, request, event, seatsLeft: left };
  }

  if (request.seats > left) {
    return { status: 'not_enough_seats', store, request, event, seatsLeft: left };
  }

  const next = { ...store, reservations: [...store.reservations, request] };
  return { status: 'confirmed', store: next, request, event, seatsLeft: left - request.seats };
}
