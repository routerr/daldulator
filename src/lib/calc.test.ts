import { describe, expect, it } from 'vitest';
import { calcResult } from './calc';

describe('calcResult — 階梯公式 y = x*30 + max(0,x-30)*25 + max(0,x-50)*20', () => {
  it('x = 0 → 0', () => {
    expect(calcResult(0)).toBe(0);
  });

  it('第一階(x ≤ 30)只用 *30', () => {
    expect(calcResult(10)).toBe(300);
    expect(calcResult(30)).toBe(900);
  });

  it('跨第二階界線(x = 31)加上 (x-30)*25', () => {
    // 31*30 + 1*25 = 930 + 25
    expect(calcResult(31)).toBe(955);
  });

  it('第二階(30 < x ≤ 50)', () => {
    // 40*30 + 10*25 = 1200 + 250
    expect(calcResult(40)).toBe(1450);
    // 50*30 + 20*25 = 1500 + 500
    expect(calcResult(50)).toBe(2000);
  });

  it('第三階(x > 50)再加上 (x-50)*20', () => {
    // 60*30 + 30*25 + 10*20 = 1800 + 750 + 200
    expect(calcResult(60)).toBe(2750);
  });

  it('負值以 0 處理', () => {
    expect(calcResult(-5)).toBe(0);
  });
});
