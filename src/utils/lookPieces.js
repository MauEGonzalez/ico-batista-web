// /src/utils/lookPieces.js
// Looks de varias piezas (ej. camisa + pantalón en las mismas fotos): cada pieza tiene su precio
// y se puede comprar sola. Estas funciones resuelven qué precio mostrar en cada lugar.
import { hasPrice } from './formatPrice.js';
import { activeDiscount, applyDiscount } from './discount.js';

export const lookPieces = (product) => (Array.isArray(product?.pieces) ? product.pieces : []);

export const isPiecesLook = (product) => lookPieces(product).length > 0;

// Precio del look completo: el cargado para el conjunto o, si no hay, la suma de las piezas
// (solo si todas tienen precio).
export const lookTotal = (product) => {
  if (hasPrice(product?.price)) return product.price;
  const pieces = lookPieces(product);
  if (!pieces.length || !pieces.every((p) => hasPrice(p.price))) return null;
  return pieces.reduce((sum, p) => sum + p.price, 0);
};

// La pieza más barata, para mostrar "Desde $…" en el catálogo
export const lookFromPrice = (product) => {
  const prices = lookPieces(product).map((p) => p.price).filter(hasPrice);
  return prices.length ? Math.min(...prices) : null;
};

// Precio que se usa para ordenar el catálogo por precio (con descuento, si hay)
export const sortPrice = (product) => {
  const base = isPiecesLook(product) ? lookFromPrice(product) ?? lookTotal(product) : hasPrice(product?.price) ? product.price : null;
  return base === null ? null : applyDiscount(base, activeDiscount(product));
};
