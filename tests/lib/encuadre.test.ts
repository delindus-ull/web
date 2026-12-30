import { expect, it } from 'vitest';
import { arrastrar, ejeRecorte, recorteCuadrado } from '../../src/lib/encuadre';

it('dice en qué eje sobra foto al recortar a 4:3', () => {
  expect(ejeRecorte(1600, 1200)).toBeNull();
  expect(ejeRecorte(1600, 900)).toBe('horizontal');
  expect(ejeRecorte(1200, 1600)).toBe('vertical');
});

it('recorta el mayor cuadrado posible, y entera si ya es cuadrada', () => {
  expect(recorteCuadrado(1000, 1000, 1, 50, 50)).toEqual({ x: 0, y: 0, lado: 1000 });
  expect(recorteCuadrado(1600, 1200, 1, 50, 50)).toEqual({ x: 200, y: 0, lado: 1200 });
  expect(recorteCuadrado(1200, 1600, 2, 100, 0)).toEqual({ x: 600, y: 0, lado: 600 });
});

it('arrastra sin salirse de la foto', () => {
  expect(arrastrar(50, 100, 400)).toBe(25);
  expect(arrastrar(50, 1000, 400)).toBe(0);
  expect(arrastrar(50, -1000, 400)).toBe(100);
  expect(arrastrar(50, 100, 0)).toBe(50);
});
