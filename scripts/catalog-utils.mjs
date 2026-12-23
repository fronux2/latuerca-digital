// Utilidades compartidas por los scripts de generación del catálogo.
import {
  brandTitles,
  categoryCopy,
  categoryDefs,
  productDefs,
  siteSettingsDef,
} from './seed-data.mjs'

export const unitLabels = {
  unidad: 'unidad',
  bolsa: 'bolsa',
  caja: 'caja',
  pack: 'pack',
  juego: 'juego',
  rollo: 'rollo',
  metro: 'metro',
  saco: 'saco',
  galón: 'galón',
  litro: 'litro',
  pliego: 'pliego',
}

export const availabilityLabels = {
  en_stock: 'En stock',
  bajo_pedido: 'Bajo pedido',
  agotado: 'Agotado',
}

export function slugify(input) {
  return String(input)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/²/g, '2')
    .replace(/&/g, ' y ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

const shortDescriptionTemplates = {
  hm: (brand) => `Herramienta manual ${brand} de acero resistente para taller, obra y proyectos de fin de semana.`,
  he: (brand) => `Equipo eléctrico ${brand} de potencia estable para perforar, cortar, lijar y terminar mejor.`,
  tf: (brand) => `Fijación de acero ${brand} con rosca precisa, lista para obra, mueblería e instalaciones.`,
  pg: (brand) => `Solución de plomería ${brand} de unión segura para instalaciones de agua fría y caliente.`,
  ei: (brand) => `Material eléctrico ${brand} para instalaciones seguras y eficientes en el hogar o el taller.`,
  pa: (brand) => `Producto de pintura ${brand} de buen cubrimiento y fácil aplicación en interiores o exteriores.`,
  cm: (brand) => `Insumo de construcción ${brand} de calidad constante para obra gruesa y terminaciones.`,
  je: (brand) => `Artículo de jardín ${brand} resistente al sol y la humedad, ideal para uso en exteriores.`,
  sc: (brand) => `Solución de seguridad ${brand} de herraje resistente y terminación anticorrosiva.`,
  aq: (brand) => `Producto de aseo ${brand} de uso diario, rendidor y seguro para el hogar y el taller.`,
}

function previousPriceFor(price) {
  const previous = Math.round((price * 1.2) / 100) * 100 - 10
  return previous > price ? previous : price + 990
}

export function expandCatalog() {
  const categories = categoryDefs.map((category, index) => ({
    key: category.key,
    slug: category.slug,
    title: category.title,
    icon: category.icon,
    color: category.color,
    description: category.description,
    order: (index + 1) * 10,
  }))

  const categoryByKey = Object.fromEntries(categories.map((category) => [category.key, category]))
  const brands = Object.values(brandTitles).map((title) => ({
    title,
    slug: slugify(title),
  }))
  const brandByTitle = Object.fromEntries(brands.map((brand) => [brand.title, brand]))

  const products = []
  for (const category of categories) {
    const rows = productDefs[category.key] ?? []
    const copies = categoryCopy[category.key] ?? [category.description]
    rows.forEach(([name, brandKey, price, rawOptions], index) => {
      const options =
        typeof rawOptions === 'string' ? {unit: rawOptions} : (rawOptions ?? {})
      const brandTitle = brandTitles[brandKey]
      if (!brandTitle) throw new Error(`Marca desconocida: ${brandKey}`)
      const brand = brandByTitle[brandTitle]
      const slug = slugify(name)
      const sku = `LT-${category.key.toUpperCase()}-${String(index + 1).padStart(3, '0')}`
      const unit = options.unit ?? 'unidad'
      const availability = options.availability ?? 'en_stock'
      const offer = Boolean(options.offer)
      const copy = copies[index % copies.length]
      const brandLine = `Marca ${brandTitle}.`
      products.push({
        name,
        slug,
        sku,
        brandTitle,
        brandSlug: brand.slug,
        categoryKey: category.key,
        categorySlug: category.slug,
        categoryTitle: category.title,
        price,
        previousPrice: offer ? previousPriceFor(price) : undefined,
        unit,
        availability,
        featured: Boolean(options.featured),
        offer,
        shortDescription: shortDescriptionTemplates[category.key](brandTitle),
        copy,
        brandLine,
        descriptionParagraphs: [copy],
      })
    })
  }

  // Detecta slugs duplicados antes de generar el seed.
  const seen = new Set()
  for (const product of products) {
    if (seen.has(product.slug)) throw new Error(`Slug duplicado: ${product.slug}`)
    seen.add(product.slug)
  }

  return {categories, brands, products}
}

export {siteSettingsDef}
