// T1-T8 of report section 5, run through validation + logic + output (no browser).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { EVENTS, SEED_RESERVATIONS } from '../src/data.js';
import { createStore, reserve, seatsLeft } from '../src/logic.js';
import { messageFor } from '../src/render.js';

const fresh = () => createStore(EVENTS, SEED_RESERVATIONS);

function run(store, name, event, seats) {
  const result = reserve(store, { name, event, seats });
  return { ...result, message: messageFor(result) };
}

test('sample data: E1 10, E2 5, E3 1 left', () => {
  const s = fresh();
  assert.deepEqual(['E1', 'E2', 'E3'].map((c) => seatsLeft(s, c)), [10, 5, 1]);
});

test('T1 normal: Ainur Test, E1, 2', () => {
  const r = run(fresh(), 'Ainur Test', 'E1', '2');
  assert.equal(r.status, 'confirmed');
  assert.equal(r.message, 'Reserved 2 seats for Ainur Test at Board Games Night. Seats left: 8.');
  assert.equal(seatsLeft(r.store, 'E1'), 8);
});

test('T2 boundary: 4 seats is accepted', () => {
  const r = run(fresh(), 'Bolat Test', 'E2', '4');
  assert.equal(r.status, 'confirmed');
  assert.equal(r.message, 'Reserved 4 seats for Bolat Test at Robotics Demo. Seats left: 1.');
});

for (const [id, seats] of [['T3', '5'], ['T4', '0']]) {
  test(`${id} boundary: ${seats} seats is rejected`, () => {
    const s = fresh();
    const r = run(s, 'Bolat Test', 'E2', seats);
    assert.equal(r.status, 'invalid_seats');
    assert.equal(r.message, 'Choose 1 to 4 seats.');
    assert.equal(r.store, s);
    assert.equal(seatsLeft(r.store, 'E2'), 5);
  });
}

test('T5 invalid: a name of spaces only', () => {
  const s = fresh();
  const r = run(s, '   ', 'E1', '2');
  assert.equal(r.status, 'invalid_name');
  assert.equal(r.message, 'Enter a name of 2 to 40 characters.');
  assert.equal(r.store, s);
});

test('T6 invalid: 2.5 seats', () => {
  const s = fresh();
  const r = run(s, 'Erlan Test', 'E1', '2.5');
  assert.equal(r.status, 'invalid_seats');
  assert.equal(r.store, s);
});

test('T7 repeated: the same request twice', () => {
  const first = run(fresh(), 'Ainur Test', 'E1', '2');
  const second = run(first.store, 'Ainur Test', 'E1', '2');
  assert.equal(first.status, 'confirmed');
  assert.equal(second.status, 'duplicate');
  assert.equal(second.message, 'Ainur Test already has a reservation for Board Games Night.');
  assert.equal(seatsLeft(second.store, 'E1'), 8);
  assert.equal(second.store.reservations.length, 2);
});

test('T8 error: more seats than are left', () => {
  const s = fresh();
  const r = run(s, 'Chen Test', 'E3', '2');
  assert.equal(r.status, 'not_enough_seats');
  assert.equal(r.message, 'Only 1 seat left for Chess Workshop.');
  assert.equal(r.store, s);
});

test('example 4: duplicate ignores case and spaces', () => {
  const r = run(fresh(), ' dana seed ', 'E3', '1');
  assert.equal(r.status, 'duplicate');
  assert.equal(r.message, 'dana seed already has a reservation for Chess Workshop.');
});

test('finding 1: seats must be plain digits', () => {
  for (const seats of ['0x2', '1e0', '+3', '4.0', '0b11', '', 'abc', '-1']) {
    const s = fresh();
    const r = run(s, 'Ainur Test', 'E1', seats);
    assert.equal(r.status, 'invalid_seats', `seats ${JSON.stringify(seats)}`);
    assert.equal(r.store, s);
  }
  assert.equal(run(fresh(), 'Ainur Test', 'E1', ' 3 ').status, 'confirmed');
});

test('finding 2: name length counts characters, not UTF-16 units', () => {
  assert.equal(run(fresh(), '\u{1F600}', 'E1', '1').status, 'invalid_name');
  assert.equal(run(fresh(), '\u{1F600}'.repeat(40), 'E1', '1').status, 'confirmed');
  assert.equal(run(fresh(), 'A'.repeat(40), 'E1', '1').status, 'confirmed');
  assert.equal(run(fresh(), 'A'.repeat(41), 'E1', '1').status, 'invalid_name');
  assert.equal(run(fresh(), 'Al', 'E1', '1').status, 'confirmed');
});

test('unknown event code', () => {
  const r = run(fresh(), 'Ainur Test', 'E9', '1');
  assert.equal(r.status, 'unknown_event');
  assert.equal(r.message, 'Choose an event from the list.');
});
