import {defineQuery} from 'groq'

// Proyección reutilizable para tarjetas, listados y relacionados.
export const PRODUCT_CARD_PROJECTION = `
  _id,
  name,
  sku,
  "slug": slug.current,
  price,
  previousPrice,
  unit,
  availability,
  featured,
  shortDescription,
  "category": category->{title, "slug": slug.current},
  "brand": brand->{title, "slug": slug.current},
  mainImage{..., "alt": alt}
`

export const SITE_SETTINGS_QUERY = defineQuery(`
  *[_type == "siteSettings"][0]{
    storeName,
    tagline,
    announcement,
    heroTitle,
    heroSubtitle,
    phone,
    whatsapp,
    email,
    address,
    hours,
    pickupNote,
    deliveryNote,
    seoDescription
  }
`)

export const CATEGORIES_QUERY = defineQuery(`
  *[_type == "category"] | order(order asc, title asc){
    _id,
    title,
    "slug": slug.current,
    description,
    order,
    "productCount": count(*[_type == "product" && references(^._id)])
  }
`)

// Una sola consulta trae el catálogo completo (con Portable Text) para derivar
// listados, fichas de producto y relacionados sin repetir llamadas a Sanity.
export const ALL_PRODUCTS_QUERY = defineQuery(`
  *[_type == "product"] | order(category->order asc, name asc){
    ${PRODUCT_CARD_PROJECTION},
    description
  }
`)
