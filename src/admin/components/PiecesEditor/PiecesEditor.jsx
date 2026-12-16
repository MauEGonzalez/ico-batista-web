// /src/admin/components/PiecesEditor/PiecesEditor.jsx
// Piezas de un look que se venden por separado (ej. camisa + pantalón en las mismas fotos).
// Cada pieza: nombre, precio y talles. Si una pieza no tiene talles, usa los de la prenda.
import React from 'react';
import SizesInput from '../SizesInput/SizesInput.jsx';
import styles from './PiecesEditor.module.css';

const MAX = 6;
const empty = () => ({ name: '', price: '', sizes: [] });

// 'Camisa "Nardo" - Pantalón "Magnolia"' → ['Camisa "Nardo"', 'Pantalón "Magnolia"']
const piecesFromName = (name) =>
  String(name || '')
    .split(/\s+-\s+/)
    .map((part) => part.trim())
    .filter(Boolean);

const PiecesEditor = ({ value = [], onChange, productName }) => {
  const update = (index, patch) => onChange(value.map((p, i) => (i === index ? { ...p, ...patch } : p)));
  const remove = (index) => onChange(value.filter((_, i) => i !== index));
  const move = (index, dir) => {
    const next = [...value];
    const target = index + dir;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    onChange(next);
  };
  const suggested = piecesFromName(productName);
  const canSplit = value.length === 0 && suggested.length > 1;

  return (
    <div className={styles.wrap}>
      {value.length === 0 && (
        <p className={styles.help}>
          Si en las fotos hay varias prendas que se venden por separado (por ejemplo, una camisa y un pantalón), cargalas acá
          con su precio. En la web se muestran dentro del mismo look y cada una se puede sumar sola a la selección.
        </p>
      )}
      {canSplit && (
        <button type="button" className={styles.split} onClick={() => onChange(suggested.map((name) => ({ ...empty(), name })))}>
          Separar en {suggested.length} piezas según el nombre ({suggested.join(' · ')})
        </button>
      )}

      {value.map((piece, index) => (
        <fieldset key={index} className={styles.piece}>
          <legend>Pieza {index + 1}</legend>
          <div className={styles.row}>
            <label className={styles.name}>
              <span>Nombre *</span>
              <input
                type="text"
                value={piece.name}
                maxLength={80}
                required
                placeholder='Ej. Camisa "Nardo"'
                onChange={(e) => update(index, { name: e.target.value })}
              />
            </label>
            <label className={styles.price}>
              <span>Precio (pesos)</span>
              <input
                type="number"
                inputMode="numeric"
                min="0"
                step="1"
                value={piece.price ?? ''}
                placeholder="Vacío = consultar"
                onChange={(e) => update(index, { price: e.target.value })}
              />
            </label>
          </div>
          <div className={styles.sizes}>
            <span>Talles de esta pieza <small>(vacío = los mismos de la prenda)</small></span>
            <SizesInput value={piece.sizes ?? []} onChange={(sizes) => update(index, { sizes })} />
          </div>
          <div className={styles.tools}>
            <button type="button" onClick={() => move(index, -1)} disabled={index === 0} aria-label="Subir">↑</button>
            <button type="button" onClick={() => move(index, 1)} disabled={index === value.length - 1} aria-label="Bajar">↓</button>
            <button type="button" className={styles.remove} onClick={() => remove(index)}>Quitar pieza</button>
          </div>
        </fieldset>
      ))}

      {value.length < MAX && (
        <button type="button" className={styles.add} onClick={() => onChange([...value, empty()])}>
          + Agregar pieza
        </button>
      )}
    </div>
  );
};

export default PiecesEditor;
