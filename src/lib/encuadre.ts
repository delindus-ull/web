// Con object-fit: cover solo sobra foto en un eje, así que un único porcentaje vale para los dos.
export const posicion = (encuadre: number) => `object-position: ${encuadre}% ${encuadre}%`;

export function ejeRecorte(ancho: number, alto: number): 'horizontal' | 'vertical' | null {
  const r = ancho / alto / (4 / 3);
  return Math.abs(r - 1) < 0.01 ? null : r > 1 ? 'horizontal' : 'vertical';
}

export function recorteCuadrado(ancho: number, alto: number, zoom: number, x: number, y: number) {
  const lado = Math.min(ancho, alto) / zoom;
  return { x: ((ancho - lado) * x) / 100, y: ((alto - lado) * y) / 100, lado };
}

// Arrastrar la foto hacia un lado enseña lo que hay en el contrario; `sobra` son los px que quedan fuera en ese eje.
export const arrastrar = (pct: number, px: number, sobra: number) => (sobra > 0 ? Math.min(100, Math.max(0, pct - (px / sobra) * 100)) : pct);
