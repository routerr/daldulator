import { describe, expect, it } from 'vitest';
import { calcResult, type FormulaConfig } from './calc';

describe('calcResult — 階梯公式 y = x*30 - max(0,x-30)*5 - max(0,x-60)*5 - max(0,x-90)*5', () => {
  it('x = 0 → 0', () => {
    expect(calcResult(0)).toBe(0);
  });

  it('第一階(x ≤ 30)只用 *30', () => {
    expect(calcResult(10)).toBe(300);
    expect(calcResult(30)).toBe(900);
  });

  it('跨第二階界線(x = 31)扣 (x-30)*5', () => {
    // 31*30 - 1*5 = 930 - 5
    expect(calcResult(31)).toBe(925);
  });

  it('第二階(30 < x ≤ 60)', () => {
    // 40*30 - 10*5 = 1200 - 50
    expect(calcResult(40)).toBe(1150);
    // 60*30 - 30*5 = 1800 - 150
    expect(calcResult(60)).toBe(1650);
  });

  it('跨第三階界線(x = 61)再扣 (x-60)*5', () => {
    // 61*30 - 31*5 - 1*5 = 1830 - 155 - 5
    expect(calcResult(61)).toBe(1670);
  });

  it('第三階(60 < x ≤ 90)', () => {
    // 75*30 - 45*5 - 15*5 = 2250 - 225 - 75
    expect(calcResult(75)).toBe(1950);
    // 90*30 - 60*5 - 30*5 = 2700 - 300 - 150
    expect(calcResult(90)).toBe(2250);
  });

  it('第四階(x > 90)再扣 (x-90)*5', () => {
    // 100*30 - 70*5 - 40*5 - 10*5 = 3000 - 350 - 200 - 50
    expect(calcResult(100)).toBe(2400);
  });

  it('負值以 0 處理', () => {
    expect(calcResult(-5)).toBe(0);
  });

  it('支援自訂公式設定', () => {
    const custom: FormulaConfig = {
      base: 20,
      floor: 8,
      baseScale: 10,
      maxScale: 40,
      tiers: 4,
    };
    // d=(20-8)/4=3, thresholds=[10,20,30,40]
    // x=35 => 700 - (25+15+5+0)*3 = 700 - 135
    expect(calcResult(35, custom)).toBe(565);
  });

  it('最終結果以 ceil 顯示', () => {
    const custom: FormulaConfig = {
      base: 10,
      floor: 7,
      baseScale: 0,
      maxScale: 20,
      tiers: 2,
    };
    // d=(10-7)/2=1.5, thresholds=[0,20]
    // x=5 => 50 - 5*1.5 = 42.5 => ceil -> 43
    expect(calcResult(5, custom)).toBe(43);
  });
});
