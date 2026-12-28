import { describe, expect, it } from 'vitest';
import { formatPrice } from '../utils/format';

describe('formatPrice', () => {
  it('formats whole dollars', () => {
    expect(formatPrice(10)).toBe('$10.00');
  });

  it('formats cents', () => {
    expect(formatPrice(109.95)).toBe('$109.95');
  });

  it('formats zero', () => {
    expect(formatPrice(0)).toBe('$0.00');
  });

  it('adds thousands separators', () => {
    expect(formatPrice(1234.5)).toBe('$1,234.50');
  });
});
