import { describe, expect, it } from 'vitest';
import { en, zh } from '../core/i18n';

describe('i18n dictionaries', () => {
  it('defines the same non-empty keys in Chinese and English', () => {
    const zhKeys = Object.keys(zh).sort();
    const enKeys = Object.keys(en).sort();

    expect(enKeys).toEqual(zhKeys);
    expect(zhKeys).toHaveLength(41);

    for (const key of zhKeys) {
      expect(zh[key as keyof typeof zh].trim().length, key).toBeGreaterThan(0);
      expect(en[key as keyof typeof en].trim().length, key).toBeGreaterThan(0);
    }
  });

  it('keeps placeholders aligned between languages', () => {
    for (const key of Object.keys(zh) as (keyof typeof zh)[]) {
      const zhPlaceholders = [...zh[key].matchAll(/\{(\w+)\}/g)].map((match) => match[1]).sort();
      const enPlaceholders = [...en[key].matchAll(/\{(\w+)\}/g)].map((match) => match[1]).sort();

      expect(enPlaceholders, key).toEqual(zhPlaceholders);
    }
  });
});
