import {defineArrayMember, defineField, defineType} from 'sanity'

const UNITS = [
  {title: 'Unidad', value: 'unidad'},
  {title: 'Bolsa', value: 'bolsa'},
  {title: 'Caja', value: 'caja'},
  {title: 'Pack', value: 'pack'},
  {title: 'Juego', value: 'juego'},
  {title: 'Rollo', value: 'rollo'},
  {title: 'Metro', value: 'metro'},
  {title: 'Saco', value: 'saco'},
  {title: 'Galón', value: 'galón'},
  {title: 'Litro', value: 'litro'},
  {title: 'Pliego', value: 'pliego'},
]

export const product = defineType({
  name: 'product',
  title: 'Producto',
  type: 'document',
  groups: [
    {name: 'general', title: 'General', default: true},
    {name: 'precios', title: 'Precio y stock'},
    {name: 'contenido', title: 'Contenido'},
  ],
  fields: [
    defineField({
      name: 'name',
      title: 'Nombre',
      type: 'string',
      group: 'general',
      validation: (rule) => rule.required().min(4).max(110),
    }),
    defineField({
      name: 'slug',
      title: 'Slug',
      type: 'slug',
      group: 'general',
      options: {source: 'name', maxLength: 96},
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'sku',
      title: 'SKU',
      type: 'string',
      group: 'general',
      description: 'Código interno único, por ejemplo LT-HM-001.',
      validation: (rule) =>
        rule
          .required()
          .regex(/^LT-[A-Z]{2}-\d{3}$/, {name: 'formato LT-XX-000'}),
    }),
    defineField({
      name: 'category',
      title: 'Categoría',
      type: 'reference',
      group: 'general',
      to: [{type: 'category'}],
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'brand',
      title: 'Marca',
      type: 'reference',
      group: 'general',
      to: [{type: 'brand'}],
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'price',
      title: 'Precio (CLP)',
      type: 'number',
      group: 'precios',
      description: 'Precio de venta en pesos chilenos, sin decimales.',
      validation: (rule) => rule.required().min(0).integer(),
    }),
    defineField({
      name: 'previousPrice',
      title: 'Precio anterior (CLP)',
      type: 'number',
      group: 'precios',
      description: 'Opcional. Solo si el producto está en oferta; debe ser mayor al precio actual.',
      validation: (rule) =>
        rule.min(0).integer().custom((value, context) => {
          if (value === undefined) return true
          const current = context.document?.price
          if (typeof current === 'number' && value <= current) {
            return 'El precio anterior debe ser mayor que el precio actual.'
          }
          return true
        }),
    }),
    defineField({
      name: 'unit',
      title: 'Unidad de venta',
      type: 'string',
      group: 'precios',
      options: {list: UNITS},
      initialValue: 'unidad',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'availability',
      title: 'Disponibilidad',
      type: 'string',
      group: 'precios',
      options: {
        list: [
          {title: 'En stock', value: 'en_stock'},
          {title: 'Bajo pedido', value: 'bajo_pedido'},
          {title: 'Agotado', value: 'agotado'},
        ],
        layout: 'radio',
      },
      initialValue: 'en_stock',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'featured',
      title: 'Destacado en portada',
      type: 'boolean',
      group: 'precios',
      initialValue: false,
    }),
    defineField({
      name: 'shortDescription',
      title: 'Descripción corta',
      type: 'text',
      rows: 2,
      group: 'contenido',
      description: 'Una o dos frases para tarjetas del catálogo y resultados de búsqueda.',
      validation: (rule) => rule.required().max(180),
    }),
    defineField({
      name: 'description',
      title: 'Descripción',
      type: 'array',
      group: 'contenido',
      of: [
        defineArrayMember({
          type: 'block',
          styles: [
            {title: 'Normal', value: 'normal'},
            {title: 'Título de sección', value: 'h3'},
          ],
          lists: [{title: 'Viñeta', value: 'bullet'}],
          marks: {
            decorators: [
              {title: 'Negrita', value: 'strong'},
              {title: 'Cursiva', value: 'em'},
            ],
          },
        }),
      ],
    }),
    defineField({
      name: 'mainImage',
      title: 'Imagen principal',
      type: 'image',
      group: 'contenido',
      options: {hotspot: true},
      fields: [
        defineField({
          name: 'alt',
          title: 'Texto alternativo',
          type: 'string',
          validation: (rule) => rule.required(),
        }),
      ],
    }),
  ],
  orderings: [
    {
      title: 'Nombre A-Z',
      name: 'nameAsc',
      by: [{field: 'name', direction: 'asc'}],
    },
    {
      title: 'Precio menor a mayor',
      name: 'priceAsc',
      by: [{field: 'price', direction: 'asc'}],
    },
  ],
  preview: {
    select: {
      title: 'name',
      sku: 'sku',
      price: 'price',
      category: 'category.title',
      brand: 'brand.title',
      media: 'mainImage',
    },
    prepare({title, sku, price, category, brand, media}) {
      const formatted =
        typeof price === 'number'
          ? new Intl.NumberFormat('es-CL', {
              style: 'currency',
              currency: 'CLP',
              maximumFractionDigits: 0,
            }).format(price)
          : ''
      return {
        title,
        subtitle: [sku, category, brand, formatted].filter(Boolean).join(' · '),
        media,
      }
    },
  },
})
