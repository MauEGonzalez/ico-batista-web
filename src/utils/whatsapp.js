// /src/utils/whatsapp.js
// Arma los links de WhatsApp con el mensaje ya escrito.
import { WHATSAPP_NUMBER } from '../config/contact.js';

export const buildWhatsAppUrl = (message) =>
  `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;

const productUrl = (id) => `${window.location.origin}/producto/${id}`;

// Talle especial para pedir la prenda a medida
export const MADE_TO_MEASURE = 'A medida';

const describeSize = (size) =>
  size === MADE_TO_MEASURE ? 'a medida' : size ? `talle ${size}` : null;

// Consulta por una sola prenda (desde la ficha del producto). piece: una pieza suelta de un look
export const productInquiryMessage = (product, size, piece = null) => {
  const sizeText = describeSize(size);
  const name = piece ? `${piece.name} — del look ${product.name}` : product.name;
  const lines = [
    'Hola Ico! Me interesa esta prenda:',
    `• ${name}${product.code ? ` [${product.code}]` : ''}${sizeText ? ` (${sizeText})` : ''}`,
    productUrl(product.id),
    '',
    size === MADE_TO_MEASURE
      ? 'Me gustaría hacerla a medida. ¿Cómo seguimos?'
      : '¿Está disponible?',
  ];
  return lines.join('\n');
};

// Consulta por varias prendas (desde "Mi selección")
export const selectionInquiryMessage = (items) => {
  const lines = ['Hola Ico! Me interesan estas prendas:', ''];
  items.forEach((item) => {
    const sizeText = describeSize(item.size);
    const qty = item.quantity > 1 ? ` x${item.quantity}` : '';
    const look = item.look ? ` — del look ${item.look}` : '';
    lines.push(`• ${item.name}${item.code ? ` [${item.code}]` : ''}${sizeText ? ` (${sizeText})` : ''}${qty}${look}`);
    lines.push(`  ${productUrl(item.id)}`);
  });
  lines.push('', '¿Están disponibles?');
  return lines.join('\n');
};

// Texto para mostrar el talle en la web ("Talle M" / "A medida")
export const sizeLabel = (size) =>
  size === MADE_TO_MEASURE ? 'A medida' : size ? `Talle ${size}` : null;
