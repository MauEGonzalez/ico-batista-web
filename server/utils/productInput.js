// /server/utils/productInput.js
// Limpia y valida lo que llega del panel: solo se aceptan estos campos, con su tipo correcto.
import { CLOUDINARY_ROOT } from '../config/cloudinary.js';

export const cleanString = (value, max) => String(value ?? '').trim().slice(0, max);

const cleanPrice = (value) => {
  if (value === null || value === undefined || value === '') return null;
  const number = Number(value);
  return Number.isFinite(number) && number > 0 ? Math.round(number) : null;
};

const cleanSizes = (value) => {
  if (!Array.isArray(value)) return [];
  const unique = [...new Set(value.map((size) => cleanString(size, 20)).filter(Boolean))];
  return unique.slice(0, 20);
};

// Piezas de un look: nombre obligatorio, precio y talles opcionales. Máximo 6.
const cleanPieces = (value) => {
  if (!Array.isArray(value)) return [];
  return value
    .map((piece) => ({
      name: cleanString(piece?.name, 80),
      price: cleanPrice(piece?.price),
      sizes: cleanSizes(piece?.sizes),
    }))
    .filter((piece) => piece.name)
    .slice(0, 6);
};

// Descuento: porcentaje entero de 0 a 90 y fecha de fin opcional ('AAAA-MM-DD': dura hasta las 23:59 de Uruguay)
export const cleanDiscount = (value) => {
  const percent = Math.round(Number(value?.percent));
  const day = String(value?.until || '').slice(0, 10);
  const until = /^\d{4}-\d{2}-\d{2}$/.test(day) ? new Date(`${day}T23:59:59-03:00`) : null;
  return {
    percent: Number.isFinite(percent) ? Math.min(90, Math.max(0, percent)) : 0,
    until: until && !Number.isNaN(until.getTime()) ? until : null,
  };
};

const cleanCategories = (value) => {
  const list = Array.isArray(value) ? value : [value];
  return [...new Set(list.map((c) => cleanString(c, 100)).filter(Boolean))].slice(0, 10);
};

export const isOurImage = (image) =>
  image &&
  typeof image.publicId === 'string' &&
  image.publicId.startsWith(`${CLOUDINARY_ROOT}/`) &&
  typeof image.url === 'string' &&
  image.url.startsWith('https://res.cloudinary.com/');

// Deja solo los campos que guardamos de una foto ya validada
export const cleanImage = (image) => ({
  publicId: image.publicId,
  url: image.url,
  width: Number(image.width) || undefined,
  height: Number(image.height) || undefined,
});

export const cleanImages = (value, max = 30) => {
  if (!Array.isArray(value)) return [];
  return value.filter(isOurImage).slice(0, max).map(cleanImage);
};

// partial = true en ediciones: solo se actualiza lo que vino
export const cleanProductInput = (body = {}, { partial = false } = {}) => {
  const data = {};
  const has = (key) => Object.prototype.hasOwnProperty.call(body, key);

  if (!partial || has('name')) data.name = cleanString(body.name, 120);
  if (!partial || has('categories')) data.categories = cleanCategories(body.categories);
  if (!partial || has('description')) data.description = cleanString(body.description, 2000);
  if (!partial || has('care')) data.care = cleanString(body.care, 1000);
  if (!partial || has('price')) data.price = cleanPrice(body.price);
  if (!partial || has('sizes')) data.sizes = cleanSizes(body.sizes);
  if (!partial || has('pieces')) data.pieces = cleanPieces(body.pieces);
  if (!partial || has('discount')) data.discount = cleanDiscount(body.discount);
  if (!partial || has('measurements')) data.measurements = cleanString(body.measurements, 300);
  if (!partial || has('madeToMeasure')) data.madeToMeasure = body.madeToMeasure !== false;
  if (!partial || has('images')) data.images = cleanImages(body.images);
  if (!partial || has('status')) data.status = body.status === 'published' ? 'published' : 'draft';
  if (!partial || has('featured')) data.featured = body.featured === true;

  return data;
};
