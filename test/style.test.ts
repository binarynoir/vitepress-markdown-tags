import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { TAG_COLORS, TAG_PRESET_COLORS, UPPERCASE_TAG_PRESETS } from '../src/constants.js';

const css = fs.readFileSync(path.join(import.meta.dirname, '../src/style.css'), 'utf8');

/** WCAG contrast ratio between two 6-digit hex colors. */
function contrast(a: string, b: string): number {
  const luminance = (hex: string) => {
    const [red, green, blue] = [1, 3, 5].map((start) => {
      const channel = parseInt(hex.slice(start, start + 2), 16) / 255;
      return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
  };
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}

describe('style.css', () => {
  it.each(TAG_COLORS)('defines a rule for the %s palette color', (color) => {
    expect(css).toMatch(new RegExp(`\\.md-tag--${color}\\s*\\{[^}]*--md-tag-color:\\s*#[0-9a-f]{6}`, 'i'));
  });

  it.each(TAG_COLORS)('keeps text readable on the %s palette color', (color) => {
    const rule = css.match(new RegExp(`\\.md-tag--${color}\\s*\\{([^}]*)\\}`))![1];
    const background = rule.match(/--md-tag-color:\s*(#[0-9a-f]{6})/i)![1];
    const text = rule.match(/--md-tag-text:\s*(#[0-9a-f]{6})/i)?.[1] ?? '#ffffff';
    expect(contrast(background, text)).toBeGreaterThanOrEqual(4.5);
  });

  it('covers every color a preset can resolve to', () => {
    for (const color of new Set(Object.values(TAG_PRESET_COLORS))) {
      expect(css).toContain(`.md-tag--${color}`);
    }
  });

  it('defines the arrow and uppercase modifiers the component emits', () => {
    expect(css).toContain('.md-tag--arrow');
    expect(css).toContain('.md-tag--uppercase');
    expect(UPPERCASE_TAG_PRESETS.length).toBeGreaterThan(0);
  });
});
