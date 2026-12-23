import {sanityClient} from 'sanity:client'
import imageUrlBuilder from '@sanity/image-url'
import {ALL_PRODUCTS_QUERY, CATEGORIES_QUERY, SITE_SETTINGS_QUERY} from './queries'
import type {Category, CategoryWithProducts, Product, SanityImage, SiteSettings} from './types'

const builder = imageUrlBuilder(sanityClient)

export function hasSanityImage(
  image?: SanityImage | null,
): image is SanityImage & {asset: {_ref: string}} {
  return Boolean(image?.asset?._ref)
}

export function sanityImageUrl(image: SanityImage, width = 800, height = 600): string {
  return builder
    .image(image)
    .width(width)
    .height(height)
    .fit('crop')
    .auto('format')
    .quality(82)
    .url()
}

export function productImageSrc(
  product: Pick<Product, 'mainImage' | 'slug'>,
  width = 800,
  height = 600,
): string {
  if (hasSanityImage(product.mainImage)) {
    return sanityImageUrl(product.mainImage, width, height)
  }
  return `/images/products/${product.slug}.svg`
}

// Caché en memoria por build: el catálogo es pequeño y estático.
// En desarrollo se consulta siempre a Sanity para ver los cambios al refrescar.
const cacheResults = !import.meta.env.DEV

function memoize<T>(loader: () => Promise<T>): () => Promise<T> {
  let promise: Promise<T> | null = null
  return () => {
    if (!cacheResults) return loader()
    promise ??= loader()
    return promise
  }
}

async function loadSiteSettings(): Promise<SiteSettings> {
  const settings = await sanityClient.fetch<SiteSettings | null>(SITE_SETTINGS_QUERY)
  if (!settings) {
    throw new Error('No se encontró el documento siteSettings en Sanity.')
  }
  return settings
}

const cachedSiteSettings = memoize(loadSiteSettings)

export function getSiteSettings(): Promise<SiteSettings> {
  return cachedSiteSettings()
}

const cachedCategories = memoize(() => sanityClient.fetch<Category[]>(CATEGORIES_QUERY))

export function getCategories(): Promise<Category[]> {
  return cachedCategories()
}

const cachedProducts = memoize(() => sanityClient.fetch<Product[]>(ALL_PRODUCTS_QUERY))

export function getProducts(): Promise<Product[]> {
  return cachedProducts()
}

const byFeaturedThenName = (a: Product, b: Product): number => {
  if (a.featured !== b.featured) return a.featured ? -1 : 1
  return a.name.localeCompare(b.name, 'es', {sensitivity: 'base'})
}

export async function getFeaturedProducts(): Promise<Product[]> {
  const products = await getProducts()
  return products.filter((product) => product.featured).slice(0, 8)
}

export async function getOfferProducts(): Promise<Product[]> {
  const products = await getProducts()
  return products
    .filter(
      (product) =>
        typeof product.previousPrice === 'number' && product.previousPrice > product.price,
    )
    .sort((a, b) => a.price - b.price)
    .slice(0, 8)
}

export async function getProductSlugs(): Promise<{slug: string}[]> {
  const products = await getProducts()
  return products.map((product) => ({slug: product.slug}))
}

export async function getCategorySlugs(): Promise<{slug: string}[]> {
  const categories = await getCategories()
  return categories.map((category) => ({slug: category.slug}))
}

export async function getProduct(slug: string): Promise<Product | null> {
  const products = await getProducts()
  const product = products.find((entry) => entry.slug === slug)
  if (!product) return null

  const related = products
    .filter(
      (entry) =>
        entry.category.slug === product.category.slug && entry.slug !== product.slug,
    )
    .sort(byFeaturedThenName)
    .slice(0, 4)

  return {...product, related}
}

export async function getCategory(slug: string): Promise<CategoryWithProducts | null> {
  const [categories, products] = await Promise.all([getCategories(), getProducts()])
  const category = categories.find((entry) => entry.slug === slug)
  if (!category) return null

  const categoryProducts = products
    .filter((product) => product.category.slug === category.slug)
    .sort(byFeaturedThenName)

  return {...category, products: categoryProducts}
}
