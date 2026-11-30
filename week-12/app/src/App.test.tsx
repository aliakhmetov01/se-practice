import { describe, it, expect } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import App from './App';

// The test environment is Node with no DOM library (no new packages), so this checks the first render
// only. Clicking "Check availability" is not simulated here; the decision itself is covered by
// availability.test.ts through the same checkAvailabilityForm the button calls.
describe('Week 12: the page, first render', () => {
  const html = renderToStaticMarkup(<App />);

  it('takes a start and a duration (not an end), a current time and a blocked switch, with the 3.3 defaults', () => {
    expect(html).toMatch(/Start<input type="time" value="11:30"/);
    expect(html).toMatch(/Duration \(minutes\)<input type="text" inputMode="numeric"[^>]*value="60"/);
    expect(html).toMatch(/Current time<input type="time" value="09:00"/);
    expect(html).toMatch(/<input type="checkbox"\/> Room blocked/);
    expect(html).not.toMatch(/>End</);
    expect(html).toContain('Check availability');
  });

  it('lists the fixed bookings B1 and B2', () => {
    expect(html).toContain('<li>B1 10:00-11:00</li>');
    expect(html).toContain('<li>B2 14:00-15:00</li>');
  });

  it('shows no decision before a check', () => {
    expect(html).not.toContain('reasonCode:');
    expect(html).not.toContain('Explain availability');
  });
});
