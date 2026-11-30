// Presentation only: holds the form state, calls the pure check, and shows its three outputs as text.
// The booking rules live in booking.ts and the input parsing in validate.ts; nothing here decides
// availability or writes to the bookings.

import { useRef, useState } from 'react';
import { BOOKINGS, ROOM_NAME, formatTime, type AvailabilityResult } from './booking';
import { checkAvailabilityForm, validateForm, type AvailabilityForm } from './validate';
import {
  DEFAULT_TIMEOUT_MS,
  explainAvailability,
  failingMockAdapter,
  mockAdapter,
  type ExplainInput,
  type ExplainResult,
} from './explain';

const DEFAULT_FORM: AvailabilityForm = { start: '11:30', durationMinutes: '60', roomBlocked: false, now: '09:00' };

/**
 * The Week 11 explanation input for a checked request, or null when there is no valid interval to
 * describe (invalid_time: the start, the duration or the end could not form a time on the same day).
 */
function explainInputFor(form: AvailabilityForm, result: AvailabilityResult): ExplainInput | null {
  if (result.reasonCode === 'invalid_time') return null;
  const read = validateForm(form);
  if (!read.ok) return null;
  const { start, durationMinutes } = read.request;
  return {
    roomLabel: ROOM_NAME,
    start: formatTime(start),
    end: formatTime(start + durationMinutes),
    isAvailable: result.isAvailable,
    reasonCode: result.reasonCode,
  };
}

export default function App() {
  const [form, setForm] = useState<AvailabilityForm>(DEFAULT_FORM);
  const [result, setResult] = useState<AvailabilityResult | null>(null);
  const [checked, setChecked] = useState<ExplainInput | null>(null);
  const [simulateFailure, setSimulateFailure] = useState(false);
  const [explaining, setExplaining] = useState(false);
  const [explained, setExplained] = useState<ExplainResult | null>(null);
  const explainRun = useRef(0);

  function clearExplanation() {
    explainRun.current += 1; // drop any explanation still in flight for an earlier check
    setExplained(null);
    setExplaining(false);
  }

  /** Any edit clears the shown decision, so a verdict never sits next to inputs it was not made for. */
  function edit<K extends keyof AvailabilityForm>(key: K, value: AvailabilityForm[K]) {
    setForm(current => ({ ...current, [key]: value }));
    setResult(null);
    setChecked(null);
    clearExplanation();
  }

  function check() {
    const outcome = checkAvailabilityForm(form);
    setResult(outcome);
    setChecked(explainInputFor(form, outcome));
    clearExplanation();
  }

  async function explain() {
    if (!checked) return;
    const run = ++explainRun.current;
    setExplaining(true);
    setExplained(null);
    const adapter = simulateFailure ? failingMockAdapter : mockAdapter;
    const answer = await explainAvailability(checked, adapter, DEFAULT_TIMEOUT_MS);
    if (run !== explainRun.current) return;
    setExplained(answer);
    setExplaining(false);
  }

  return (
    <main className="page">
      <h1>Smart Campus Room Availability</h1>
      <p className="room">{ROOM_NAME} (fictional room, fictional bookings)</p>

      <form
        noValidate
        onSubmit={e => {
          e.preventDefault();
          check();
        }}
      >
        <div className="row">
          <label>
            Start
            <input type="time" value={form.start} onChange={e => edit('start', e.target.value)} />
          </label>
          <label>
            Duration (minutes)
            <input
              type="text"
              inputMode="numeric"
              autoComplete="off"
              value={form.durationMinutes}
              onChange={e => edit('durationMinutes', e.target.value)}
            />
          </label>
          <label>
            Current time
            <input type="time" value={form.now} onChange={e => edit('now', e.target.value)} />
          </label>
          <label className="inline">
            <input type="checkbox" checked={form.roomBlocked} onChange={e => edit('roomBlocked', e.target.checked)} /> Room blocked
          </label>
        </div>
        <button type="submit">Check availability</button>
      </form>

      <div aria-live="polite">
        {result && (
          <section className={`decision ${result.isAvailable ? 'available' : 'unavailable'}`} aria-label="Decision">
            <p className="verdict">{result.isAvailable ? 'Available' : 'Unavailable'}</p>
            <p className="codes">
              <code>isAvailable: {String(result.isAvailable)}</code> <code>reasonCode: {result.reasonCode}</code>
            </p>
            <p className="message">{result.message}</p>
          </section>
        )}
      </div>

      {checked && (
        <section className="explain" aria-label="Explanation">
          <div className="explain-controls">
            <button type="button" className="secondary" onClick={explain} disabled={explaining}>
              {explaining ? 'Explaining…' : 'Explain availability'}
            </button>
            <label className="inline">
              <input type="checkbox" checked={simulateFailure} onChange={e => setSimulateFailure(e.target.checked)} /> Simulate API failure
            </label>
          </div>
          <div aria-live="polite">
            {explained?.kind === 'generated' && (
              <div className="explanation">
                <p className="explanation-label">Generated explanation (mock), not a booking decision</p>
                <p>{explained.explanation}</p>
              </div>
            )}
            {explained?.kind === 'fallback' && (
              <div className="explanation">
                <p className="explanation-label">Fallback explanation from the booking rules (the generated one was unavailable), not a booking decision</p>
                <p>{explained.explanation}</p>
              </div>
            )}
            {explained?.kind === 'rejected' && <p className="error">Cannot explain this request: {explained.error}</p>}
          </div>
        </section>
      )}

      <h2>Existing bookings</h2>
      <ul className="bookings">
        {BOOKINGS.map((b, i) => (
          <li key={b.id ?? i}>
            {b.id} {formatTime(b.start)}-{formatTime(b.end)}
          </li>
        ))}
      </ul>
    </main>
  );
}
