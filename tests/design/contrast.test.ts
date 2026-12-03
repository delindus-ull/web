import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';

const css = readFileSync(new URL('../../src/styles/tokens.css', import.meta.url), 'utf8');
const tokens = Object.fromEntries([...css.matchAll(/--([\w-]+):\s*(#[0-9a-f]{6})/gi)].map(([, k, v]) => [k, v]));

const luminance = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

const ratio = (a: string, b: string) => {
  const [hi, lo] = [luminance(tokens[a]), luminance(tokens[b])].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

test('tokens finales de la dirección A (Petróleo)', () => {
  expect(tokens).toMatchObject({
    azul: '#2a7484',
    'azul-claro': '#e5f0f2',
    'azul-texto': '#2a7484',
    'azul-luz': '#6fb3c2',
    oro: '#c3932d',
    morado: '#5c068c',
    negro: '#000000',
    blanco: '#ffffff',
    niebla: '#b3c8cc',
    roca: '#1a2427',
  });
});

test.each([
  ['blanco', 'azul'],
  ['blanco', 'morado'],
  ['blanco', 'negro'],
  ['negro', 'oro'],
  ['negro', 'blanco'],
  ['negro', 'azul-claro'],
  ['azul-luz', 'negro'],
  ['niebla', 'negro'],
  ['morado', 'blanco'],
  ['morado', 'azul-claro'],
  ['azul-texto', 'blanco'],
  ['azul-texto', 'azul-claro'],
])('texto %s sobre %s cumple AA (4.5:1)', (fg, bg) => {
  expect(ratio(fg, bg)).toBeGreaterThanOrEqual(4.5);
});

test.each([
  ['azul-luz', 'negro'],
  ['blanco', 'azul'],
  ['blanco', 'morado'],
  ['morado', 'oro'],
  ['morado', 'blanco'],
])('foco %s sobre %s cumple 3:1', (outline, bg) => {
  expect(ratio(outline, bg)).toBeGreaterThanOrEqual(3);
});

test('azul-luz sobre azul no llega a 3:1, así que no sirve como foco en la cabecera', () => {
  expect(ratio('azul-luz', 'azul')).toBeLessThan(3);
});
