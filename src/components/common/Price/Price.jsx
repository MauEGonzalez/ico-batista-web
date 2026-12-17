// /src/components/common/Price/Price.jsx
// Muestra un precio en la moneda elegida. Si la prenda no tiene precio, muestra "Consultar precio".
// Con discount (porcentaje) muestra el precio normal tachado, el precio con descuento y la etiqueta "−10 %".

import React from 'react';
import { useCurrency } from '../../../context/currencyContextValue.js';
import { hasPrice } from '../../../utils/formatPrice.js';
import { applyDiscount } from '../../../utils/discount.js';
import styles from './Price.module.css';

const Price = ({ value, className = '', prefix = '', discount = 0 }) => {
  const { currency, format } = useCurrency();

  if (!hasPrice(value)) {
    return <span className={`${styles.consult} ${className}`}>Consultar precio</span>;
  }

  return (
    <span
      className={className}
      title={currency === 'USD' ? 'Valor aproximado según el tipo de cambio del día' : undefined}
    >
      {prefix && `${prefix} `}
      {discount > 0 && (
        <>
          <s className={styles.before} aria-label={`Antes ${format(value)}`}>{format(value)}</s>{' '}
        </>
      )}
      {currency === 'USD' && <span className={styles.approx} aria-label="aproximadamente">≈ </span>}
      {format(applyDiscount(value, discount))}
      {discount > 0 && <span className={styles.badge}>−{discount}%</span>}
    </span>
  );
};

export default Price;
