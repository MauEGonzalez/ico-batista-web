// /src/utils/discount.js
// Descuento de una prenda: porcentaje sobre su precio (y sobre cada pieza si es un look),
// vigente hasta la fecha de fin si la tiene.
export const activeDiscount = (product) => {
  const d = product?.discount;
  if (!d || !(d.percent > 0)) return 0;
  if (d.until && new Date(d.until) <= new Date()) return 0;
  return d.percent;
};

export const applyDiscount = (value, percent) =>
  typeof value === 'number' && percent > 0 ? Math.round((value * (100 - percent)) / 100) : value;

// Fecha de fin para mostrar: "hasta el 31/1"
export const discountUntilText = (product) => {
  const until = product?.discount?.until;
  if (!until) return '';
  return new Date(until).toLocaleDateString('es-UY', { day: 'numeric', month: 'numeric', timeZone: 'America/Montevideo' });
};
