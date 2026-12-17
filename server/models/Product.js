// /server/models/Product.js
import mongoose from 'mongoose';
import { isValidCategory } from '../../src/categories.js';
import { imageSchema } from './imageSchema.js';

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'El nombre es obligatorio'], trim: true, maxlength: 120 },
    // Se usa en la URL: /producto/vestido-aurora
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    // Código interno de la prenda (IB-0001, IB-0002...). Se asigna solo al crearla.
    code: { type: String, unique: true, sparse: true, uppercase: true, trim: true },
    // Una prenda puede estar en varias categorías (ej. Hombre › Accesorios y Mujer › Accesorios)
    categories: {
      type: [String],
      validate: [
        { validator: (list) => Array.isArray(list) && list.length > 0, message: 'Elegí al menos una categoría' },
        { validator: (list) => list.every(isValidCategory), message: 'Categoría inválida' },
      ],
    },
    description: { type: String, trim: true, maxlength: 2000, default: '' },
    // Cuidados de la prenda: una indicación por línea ("Lavar a mano en agua fría")
    care: { type: String, trim: true, maxlength: 1000, default: '' },
    // Precio en pesos uruguayos. null = "Consultar precio"
    price: { type: Number, min: [0, 'El precio no puede ser negativo'], default: null },
    sizes: { type: [String], default: [] },            // Talles en stock: ['S', 'M']
    // Descuento sobre el precio (y sobre cada pieza de un look). until: hasta cuándo dura (null = sin fecha de fin)
    discount: {
      type: new mongoose.Schema(
        {
          percent: { type: Number, min: 0, max: 90, default: 0 },
          until: { type: Date, default: null },
        },
        { _id: false }
      ),
      default: () => ({ percent: 0, until: null }),
    },
    // Look de varias piezas que se venden por separado (ej. camisa + pantalón en las mismas fotos).
    // Cada pieza tiene su nombre, su precio y sus talles. Vacío = prenda común.
    pieces: {
      type: [
        new mongoose.Schema(
          {
            name: { type: String, trim: true, maxlength: 80, required: true },
            price: { type: Number, min: 0, default: null },
            sizes: { type: [String], default: [] },
          },
          { _id: false }
        ),
      ],
      default: [],
    },
    measurements: { type: String, trim: true, maxlength: 300, default: '' },
    madeToMeasure: { type: Boolean, default: true },   // Se puede pedir a medida
    images: { type: [imageSchema], default: [] },      // La primera es la portada
    status: { type: String, enum: ['draft', 'published'], default: 'draft' },
    featured: { type: Boolean, default: false },       // Aparece en "Productos destacados"
    // Posición en la web (menor = aparece antes). Se define en el panel, "Orden y vista previa".
    // Las prendas nuevas reciben un número negativo para aparecer primero hasta que se reordenen.
    sortOrder: { type: Number, default: () => -Date.now(), index: true },
    // Carpeta de origen si vino de la importación masiva (evita importarla dos veces)
    importKey: { type: String, index: true, sparse: true },
  },
  { timestamps: true }
);

productSchema.index({ status: 1, categories: 1 });

// Formato que consume la web pública (sin campos internos)
productSchema.methods.toPublicJSON = function toPublicJSON() {
  return {
    id: this.slug,
    code: this.code,
    name: this.name,
    categories: this.categories,
    description: this.description,
    care: this.care,
    price: this.price,
    sizes: this.sizes,
    pieces: (this.pieces ?? []).map(({ name, price, sizes }) => ({ name, price, sizes })),
    // Solo se manda si está vigente
    discount:
      this.discount?.percent > 0 && (!this.discount.until || this.discount.until > new Date())
        ? { percent: this.discount.percent, until: this.discount.until }
        : null,
    measurements: this.measurements,
    madeToMeasure: this.madeToMeasure,
    featured: this.featured,
    sortOrder: this.sortOrder,
    images: this.images.map(({ url, width, height }) => ({ url, width, height })),
  };
};

export const Product = mongoose.models.Product || mongoose.model('Product', productSchema);
