// /src/components/common/LookPieces/LookPieces.jsx
// Piezas de un look que se venden por separado: cada una con su precio, sus talles
// y su propio botón para sumarla a la selección o consultarla por WhatsApp.
import React, { useState } from 'react';
import Price from '../Price/Price.jsx';
import { activeDiscount } from '../../../utils/discount.js';
import { buildWhatsAppUrl, productInquiryMessage, MADE_TO_MEASURE } from '../../../utils/whatsapp.js';
import styles from './LookPieces.module.css';

const isUniqueMark = (size) => size.normalize('NFD').replace(/[̀-ͯ]/g, '').trim().toLowerCase() === 'unico';

const Piece = ({ product, piece, index, onAdd }) => {
  const raw = piece.sizes?.length ? piece.sizes : product.sizes ?? [];
  const unique = raw.some(isUniqueMark);
  const stock = raw.filter((s) => !isUniqueMark(s));
  const canMadeToMeasure = product.madeToMeasure !== false && !unique;
  const sizes = canMadeToMeasure ? [...stock, MADE_TO_MEASURE] : stock;
  const [size, setSize] = useState(unique && stock.length === 1 ? stock[0] : null);
  const labelId = `piece-${index}-sizes`;

  return (
    <li className={styles.piece}>
      <div className={styles.head}>
        <h3 className={styles.name}>{piece.name}</h3>
        <span className={styles.price}><Price value={piece.price} discount={activeDiscount(product)} /></span>
      </div>
      {unique && <p className={styles.unique}>Pieza única</p>}
      {sizes.length > 0 && (
        <div className={styles.sizes} role="radiogroup" aria-labelledby={labelId}>
          <span id={labelId} className={styles.sizesLabel}>Talle{size ? `: ${size}` : ''}</span>
          <div className={styles.options}>
            {sizes.map((s) => (
              <button
                type="button"
                key={s}
                role="radio"
                aria-checked={size === s}
                className={size === s ? styles.selected : ''}
                onClick={() => setSize(s)}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      )}
      <div className={styles.actions}>
        <button type="button" className={styles.add} onClick={() => onAdd({ index, name: piece.name, price: piece.price }, size)}>
          Añadir a mi selección
        </button>
        <a
          className={styles.ask}
          href={buildWhatsAppUrl(productInquiryMessage(product, size, piece))}
          target="_blank"
          rel="noopener noreferrer"
        >
          Consultar
        </a>
      </div>
    </li>
  );
};

const LookPieces = ({ product, onAdd }) => (
  <section className={styles.wrap} aria-label="Piezas de este look">
    <h2 className={styles.title}>Piezas de este look</h2>
    <p className={styles.hint}>Cada pieza se vende por separado: elegí solo la que te guste o el look completo.</p>
    <ul className={styles.list}>
      {product.pieces.map((piece, index) => (
        <Piece key={`${piece.name}-${index}`} product={product} piece={piece} index={index} onAdd={onAdd} />
      ))}
    </ul>
  </section>
);

export default LookPieces;
