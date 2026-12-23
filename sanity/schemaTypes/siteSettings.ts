import {defineField, defineType} from 'sanity'

export const siteSettings = defineType({
  name: 'siteSettings',
  title: 'Configuración del sitio',
  type: 'document',
  fields: [
    defineField({
      name: 'storeName',
      title: 'Nombre de la tienda',
      type: 'string',
      initialValue: 'La Tuerca',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'tagline',
      title: 'Bajada',
      type: 'string',
      description: 'Frase breve bajo el nombre de la tienda.',
      validation: (rule) => rule.required().max(100),
    }),
    defineField({
      name: 'announcement',
      title: 'Aviso superior',
      type: 'string',
      description: 'Barra informativa en la parte superior del sitio.',
      validation: (rule) => rule.max(140),
    }),
    defineField({
      name: 'heroTitle',
      title: 'Título principal',
      type: 'string',
      validation: (rule) => rule.required().max(90),
    }),
    defineField({
      name: 'heroSubtitle',
      title: 'Texto principal',
      type: 'text',
      rows: 3,
      validation: (rule) => rule.required().max(260),
    }),
    defineField({
      name: 'phone',
      title: 'Teléfono',
      type: 'string',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'whatsapp',
      title: 'WhatsApp',
      type: 'string',
      description: 'Número con código de país, solo dígitos. Ej: 56912345678',
      validation: (rule) => rule.required().regex(/^\d{8,15}$/, {name: 'solo dígitos'}),
    }),
    defineField({
      name: 'email',
      title: 'Correo electrónico',
      type: 'string',
      validation: (rule) => rule.required().email(),
    }),
    defineField({
      name: 'address',
      title: 'Dirección',
      type: 'string',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'hours',
      title: 'Horario de atención',
      type: 'string',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'pickupNote',
      title: 'Nota de retiro en tienda',
      type: 'text',
      rows: 2,
    }),
    defineField({
      name: 'deliveryNote',
      title: 'Nota de despacho',
      type: 'text',
      rows: 2,
    }),
    defineField({
      name: 'seoDescription',
      title: 'Descripción SEO',
      type: 'text',
      rows: 2,
      description: 'Meta descripción para buscadores (idealmente entre 120 y 160 caracteres).',
      validation: (rule) => rule.required().min(80).max(170),
    }),
  ],
  preview: {
    prepare() {
      return {title: 'Configuración del sitio'}
    },
  },
})
