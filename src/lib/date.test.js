import { describe, expect, it } from 'vitest';
import { day } from './date.js';

describe('day', () => {
  it('reads the date as written, whatever the zone', () => {
    expect(day('2026-06-27')).toBe('Jun 27, 2026');
  });
});
