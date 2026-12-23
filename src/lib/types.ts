import type {PortableTextBlock} from '@portabletext/types'

export type Availability = 'en_stock' | 'bajo_pedido' | 'agotado'

export interface SanityImage {
  asset?: {_ref: string}
  alt?: string
  hotspot?: {x: number; y: number; height?: number; width?: number}
  crop?: {top: number; bottom: number; left: number; right: number}
}

export interface Product {
  _id: string
  name: string
  sku: string
  slug: string
  price: number
  previousPrice?: number | null
  unit: string
  availability: Availability
  featured: boolean
  shortDescription: string
  description?: PortableTextBlock[] | null
  category: {title: string; slug: string}
  brand: {title: string; slug: string}
  mainImage?: SanityImage | null
  related?: Product[]
}

export interface Category {
  _id: string
  title: string
  slug: string
  description: string
  order: number
  productCount?: number
}

export interface CategoryWithProducts extends Omit<Category, 'productCount'> {
  products: Product[]
}

export interface SiteSettings {
  storeName: string
  tagline: string
  announcement?: string | null
  heroTitle: string
  heroSubtitle: string
  phone: string
  whatsapp: string
  email: string
  address: string
  hours: string
  pickupNote?: string | null
  deliveryNote?: string | null
  seoDescription: string
}
