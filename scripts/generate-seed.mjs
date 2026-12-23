// Genera sanity/seed.json con categorías, marcas, configuración del sitio y 201 productos.
import {writeFileSync} from 'node:fs'
import {dirname, resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {
  availabilityLabels,
  expandCatalog,
  siteSettingsDef,
  slugify,
  unitLabels,
} from './catalog-utils.mjs'

const here = dirname(fileURLToPath(import.meta.url))
const outputPath = resolve(here, '..', 'sanity', 'seed.json')

const {categories, brands, products} = expandCatalog()

let keyCounter = 0
function key() {
  keyCounter += 1
  return `k${String(keyCounter).padStart(5, '0')}`
}

function span(text, marks = []) {
  return {_type: 'span', _key: key(), marks, text}
}

function block(text, {style = 'normal', listItem, level} = {}) {
  return {
    _type: 'block',
    _key: key(),
    style,
    markDefs: [],
    children: [span(text)],
    ...(listItem ? {listItem, level: level ?? 1} : {}),
  }
}

function productDescription(product) {
  const bullets = [
    product.brandLine,
    `Unidad de venta: ${unitLabels[product.unit] ?? product.unit}.`,
    `Disponibilidad: ${availabilityLabels[product.availability]}.`,
    'Garantía de 6 meses por defectos de fabricación.',
  ]

  return [
    ...product.descriptionParagraphs.map((text) => block(text)),
    block('Detalles del producto', {style: 'h3'}),
    ...bullets.map((text) => block(text, {listItem: 'bullet', level: 1})),
    block(
      `Código SKU ${product.sku}. Consúltalo en tienda o al WhatsApp y coordina retiro en 2 horas o despacho a domicilio en la Región Metropolitana.`,
    ),
  ]
}

const documents = [
  {...siteSettingsDef},
  ...categories.map((category) => ({
    _id: `category-${category.slug}`,
    _type: 'category',
    title: category.title,
    slug: {_type: 'slug', current: category.slug},
    description: category.description,
    order: category.order,
  })),
  ...brands.map((brand) => ({
    _id: `brand-${brand.slug}`,
    _type: 'brand',
    title: brand.title,
    slug: {_type: 'slug', current: brand.slug},
  })),
  ...products.map((product) => ({
    _type: 'product',
    name: product.name,
    slug: {_type: 'slug', current: product.slug},
    sku: product.sku,
    category: {_type: 'reference', _ref: `category-${product.categorySlug}`},
    brand: {_type: 'reference', _ref: `brand-${product.brandSlug}`},
    price: product.price,
    ...(product.previousPrice ? {previousPrice: product.previousPrice} : {}),
    unit: product.unit,
    availability: product.availability,
    featured: product.featured,
    shortDescription: product.shortDescription,
    description: productDescription(product),
  })),
]

writeFileSync(outputPath, JSON.stringify(documents, null, 2) + '\n', 'utf8')

console.log(`Seed escrito en ${outputPath}`)
console.log(
  `Documentos: ${documents.length} (${categories.length} categorías, ${brands.length} marcas, ${products.length} productos, 1 configuración)`,
)
console.log(
  'Destacados:',
  products
    .filter((product) => product.featured)
    .map((product) => product.name)
    .join(' | '),
)
console.log('Ofertas:', products.filter((product) => product.offer).length)
