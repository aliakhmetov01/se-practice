// Wiring only: reads the form, calls the logic, hands the result to the output functions.

import { EVENTS, SEED_RESERVATIONS } from './data.js';
import { createStore, reserve, seatsLeft } from './logic.js';
import { showEvents, showReservations, showResult } from './render.js';

let store = createStore(EVENTS, SEED_RESERVATIONS);

const form = document.querySelector('#reserve-form');
const select = document.querySelector('#event');
const box = document.querySelector('#result');
const tbody = document.querySelector('#events tbody');
const list = document.querySelector('#reservations');

for (const event of EVENTS) {
  const option = document.createElement('option');
  option.value = event.code;
  option.textContent = `${event.code} · ${event.title}`;
  select.append(option);
}

function redraw() {
  showEvents(tbody, store, seatsLeft);
  showReservations(list, store);
}

form.addEventListener('submit', (e) => {
  e.preventDefault();
  const data = new FormData(form);
  const result = reserve(store, {
    name: data.get('name'),
    event: data.get('event'),
    seats: data.get('seats'),
  });
  store = result.store;
  showResult(box, result);
  redraw();
});

redraw();
