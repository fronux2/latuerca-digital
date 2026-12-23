import type {Availability} from './types'

export const SITE_URL = 'https://latuerca.cl'

export function formatCLP(value: number): string {
  return `$ ${Math.round(value)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, '.')}`
}

export function formatUnit(unit: string): string {
  return unit === 'unidad' ? 'c/u' : `/ ${unit}`
}

export function formatUnitLong(unit: string): string {
  return unit === 'unidad' ? 'Precio por unidad' : `Precio por ${unit}`
}

export function discountPercent(price: number, previousPrice?: number | null): number | null {
  if (!previousPrice || previousPrice <= price) return null
  return Math.round((1 - price / previousPrice) * 100)
}

export function availabilityInfo(availability: Availability | string): {
  label: string
  tone: 'stock' | 'order' | 'out'
} {
  if (availability === 'en_stock') return {label: 'En stock', tone: 'stock'}
  if (availability === 'bajo_pedido') return {label: 'Bajo pedido', tone: 'order'}
  return {label: 'Agotado', tone: 'out'}
}

export function whatsappHref(phone: string, message: string): string {
  return `https://wa.me/${phone.replace(/\D/g, '')}?text=${encodeURIComponent(message)}`
}

export function productWhatsappMessage(
  product: {name: string; sku: string; price: number; slug: string},
  whatsapp: string,
): string {
  return whatsappHref(
    whatsapp,
    `Hola La Tuerca, quiero consultar por "${product.name}" (${product.sku}), precio ${formatCLP(product.price)}. ${SITE_URL}/producto/${product.slug}`,
  )
}
