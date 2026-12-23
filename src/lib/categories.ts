export type CategoryIconName =
  | 'hammer'
  | 'drill'
  | 'bolt'
  | 'faucet'
  | 'bulb'
  | 'roller'
  | 'brick'
  | 'leaf'
  | 'lock'
  | 'spray'

export interface CategoryMeta {
  color: string
  icon: CategoryIconName
}

export const CATEGORY_META: Record<string, CategoryMeta> = {
  'herramientas-manuales': {color: '#B45309', icon: 'hammer'},
  'herramientas-electricas': {color: '#1E5A7A', icon: 'drill'},
  'tornilleria-y-fijaciones': {color: '#57534E', icon: 'bolt'},
  'plomeria-y-gasfiteria': {color: '#0F766E', icon: 'faucet'},
  'electricidad-e-iluminacion': {color: '#A16207', icon: 'bulb'},
  'pinturas-y-acabados': {color: '#B91C1C', icon: 'roller'},
  'construccion-y-materiales': {color: '#7C5C3E', icon: 'brick'},
  'jardin-y-exterior': {color: '#15803D', icon: 'leaf'},
  'seguridad-y-cerrajeria': {color: '#334155', icon: 'lock'},
  'aseo-y-quimicos': {color: '#0E7490', icon: 'spray'},
}

export function categoryMeta(slug: string): CategoryMeta {
  return CATEGORY_META[slug] ?? {color: '#B45309', icon: 'hammer'}
}
