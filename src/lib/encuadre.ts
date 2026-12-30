// Con object-fit: cover solo sobra foto en un eje, así que un único porcentaje vale para los dos.
export const posicion = (encuadre: number) => `object-position: ${encuadre}% ${encuadre}%`;

export function ejeRecorte(ancho: number, alto: number): 'horizontal' | 'vertical' | null {
  const r = ancho / alto / (4 / 3);
  return Math.abs(r - 1) < 0.01 ? null : r > 1 ? 'horizontal' : 'vertical';
}
