// User-facing output: the exact sentences of the contract (report section 2.3).
// Builds text only; the page puts it on screen with textContent, never innerHTML.

function seatWord(n) {
  return n === 1 ? 'seat' : 'seats';
}

export function messageFor(result) {
  const title = result.event ? result.event.title : '';
  switch (result.status) {
    case 'confirmed':
      return `Reserved ${result.request.seats} ${seatWord(result.request.seats)} for ${result.request.name} at ${title}. Seats left: ${result.seatsLeft}.`;
    case 'invalid_name':
      return 'Enter a name of 2 to 40 characters.';
    case 'unknown_event':
      return 'Choose an event from the list.';
    case 'invalid_seats':
      return 'Choose 1 to 4 seats.';
    case 'duplicate':
      return `${result.request.name} already has a reservation for ${title}.`;
    case 'not_enough_seats':
      return `Only ${result.seatsLeft} ${seatWord(result.seatsLeft)} left for ${title}.`;
    default:
      return 'Something went wrong. Nothing was reserved.';
  }
}

/** Show the result of one request in the status box. */
export function showResult(box, result) {
  box.textContent = messageFor(result);
  box.dataset.status = result.status;
  box.className = result.status === 'confirmed' ? 'result ok' : 'result error';
}

/** Redraw the table of events and their seats left. */
export function showEvents(tbody, store, seatsLeft) {
  tbody.replaceChildren();
  for (const event of store.events) {
    const row = document.createElement('tr');
    for (const value of [event.code, event.title, event.capacity, seatsLeft(store, event.code)]) {
      const cell = document.createElement('td');
      cell.textContent = String(value);
      row.append(cell);
    }
    tbody.append(row);
  }
}

/** Redraw the list of stored reservations. */
export function showReservations(list, store) {
  list.replaceChildren();
  for (const r of store.reservations) {
    const item = document.createElement('li');
    item.textContent = `${r.name} · ${r.event} · ${r.seats} ${seatWord(r.seats)}`;
    list.append(item);
  }
}
