// Genera una ilustración SVG por producto en public/images/products/<slug>.svg.
// Las imágenes son ilustraciones de catálogo (marca, categoría e icono) hasta que se
// suban fotos reales al campo mainImage de Sanity.
import {mkdirSync, writeFileSync} from 'node:fs'
import {dirname, resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {expandCatalog} from './catalog-utils.mjs'

const here = dirname(fileURLToPath(import.meta.url))
const outDir = resolve(here, '..', 'public', 'images', 'products')
mkdirSync(outDir, {recursive: true})

function escapeXml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

const icons = {
  hammer: (color) => `
    <g transform="rotate(-32 60 60)">
      <rect x="52" y="38" width="16" height="68" rx="6" fill="#fff"/>
      <path d="M28 20 H88 L98 34 L86 34 L82 50 H38 L34 34 H28 Z" fill="#fff"/>
      <rect x="44" y="20" width="8" height="30" rx="3" fill="${color}" opacity=".22"/>
    </g>`,
  drill: (color) => `
    <rect x="18" y="42" width="62" height="32" rx="12" fill="#fff"/>
    <rect x="76" y="50" width="28" height="14" rx="5" fill="#fff"/>
    <rect x="78" y="54" width="30" height="6" rx="3" fill="${color}" opacity=".35"/>
    <rect x="36" y="72" width="22" height="34" rx="9" fill="#fff"/>
    <rect x="32" y="100" width="32" height="8" rx="4" fill="#fff"/>
    <circle cx="32" cy="58" r="10" fill="none" stroke="#fff" stroke-width="7"/>
    <circle cx="32" cy="58" r="4" fill="${color}"/>`,
  bolt: (color) => `
    <path d="M60 8 L100 31 V74 L60 97 L20 74 V31 Z" fill="#fff"/>
    <circle cx="60" cy="52.5" r="19" fill="${color}"/>
    <path d="M52 45 L68 45 M52 52.5 L68 52.5 M52 60 L68 60" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".85"/>`,
  faucet: (color) => `
    <path d="M26 98 V56 C26 34 42 20 62 20 H76 V38 H62 C52 38 44 46 44 56 V98 Z" fill="#fff"/>
    <rect x="68" y="16" width="38" height="16" rx="8" fill="#fff"/>
    <rect x="86" y="32" width="14" height="20" rx="5" fill="#fff"/>
    <rect x="14" y="94" width="66" height="12" rx="6" fill="#fff"/>
    <path d="M70 92 V98" stroke="#fff" stroke-width="8" stroke-linecap="round"/>
    <circle cx="108" cy="76" r="5" fill="#fff" opacity=".75"/>
    <circle cx="100" cy="94" r="4" fill="#fff" opacity=".55"/>`,
  bulb: (color) => `
    <path d="M60 12 A31 31 0 0 0 39 66 C45 71 47 77 47 83 H73 C73 77 75 71 81 66 A31 31 0 0 0 60 12 Z" fill="#fff"/>
    <path d="M54 37 L48 57 H58 L54 74 L72 49 H61 L67 37 Z" fill="${color}" opacity=".8"/>
    <rect x="47" y="89" width="26" height="9" rx="4" fill="#fff"/>
    <rect x="51" y="101" width="18" height="8" rx="4" fill="#fff"/>`,
  roller: (color) => `
    <rect x="18" y="24" width="68" height="28" rx="12" fill="#fff"/>
    <path d="M86 31 H102 V60 H64 V72" fill="none" stroke="#fff" stroke-width="9" stroke-linejoin="round" stroke-linecap="round"/>
    <rect x="52" y="68" width="24" height="42" rx="10" fill="#fff"/>
    <rect x="58" y="76" width="12" height="26" rx="5" fill="${color}" opacity=".25"/>`,
  brick: (color) => `
    <g fill="#fff">
      <rect x="12" y="24" width="44" height="20" rx="4"/>
      <rect x="64" y="24" width="44" height="20" rx="4"/>
      <rect x="38" y="50" width="44" height="20" rx="4"/>
      <rect x="90" y="50" width="20" height="20" rx="4"/>
      <rect x="12" y="76" width="44" height="20" rx="4"/>
      <rect x="64" y="76" width="44" height="20" rx="4"/>
    </g>
    <path d="M54 44 H71 M38 44 M12 70 H28 M82 70 H92 M56 70 M56 96 H64 M84 96 H102 M26 96" stroke="${color}" stroke-width="4" opacity=".25"/>`,
  leaf: (color) => `
    <path d="M102 14 C50 18 22 46 22 82 C22 90 24 96 29 102 C75 98 108 66 102 14 Z" fill="#fff"/>
    <path d="M34 98 C46 72 64 52 88 38" fill="none" stroke="${color}" stroke-width="6" stroke-linecap="round"/>
    <path d="M56 68 L56 48 M70 54 L82 56" stroke="${color}" stroke-width="5" stroke-linecap="round" opacity=".65"/>`,
  lock: (color) => `
    <path d="M40 54 V38 A20 20 0 0 1 80 38 V54" fill="none" stroke="#fff" stroke-width="11" stroke-linecap="round"/>
    <rect x="24" y="50" width="72" height="56" rx="14" fill="#fff"/>
    <circle cx="60" cy="74" r="8" fill="${color}"/>
    <rect x="56" y="78" width="8" height="14" rx="4" fill="${color}"/>`,
  spray: (color) => `
    <rect x="38" y="38" width="38" height="68" rx="12" fill="#fff"/>
    <rect x="48" y="20" width="20" height="20" rx="5" fill="#fff"/>
    <rect x="52" y="10" width="24" height="9" rx="4" fill="#fff"/>
    <path d="M86 26 L104 16 M88 42 H108 M86 58 L104 68" stroke="#fff" stroke-width="7" stroke-linecap="round"/>
    <rect x="46" y="58" width="22" height="26" rx="6" fill="${color}" opacity=".25"/>
    <rect x="50" y="66" width="14" height="3" rx="1.5" fill="#fff"/>
    <rect x="50" y="73" width="14" height="3" rx="1.5" fill="#fff"/>`,
}

const {products} = expandCatalog()

for (const product of products) {
  const category = {
    title: product.categoryTitle,
    key: product.categoryKey,
  }
  const iconKey = {
    hm: 'hammer',
    he: 'drill',
    tf: 'bolt',
    pg: 'faucet',
    ei: 'bulb',
    pa: 'roller',
    cm: 'brick',
    je: 'leaf',
    sc: 'lock',
    aq: 'spray',
  }[category.key]
  const colors = {
    hm: '#B45309',
    he: '#1E5A7A',
    tf: '#57534E',
    pg: '#0F766E',
    ei: '#A16207',
    pa: '#B91C1C',
    cm: '#7C5C3E',
    je: '#15803D',
    sc: '#334155',
    aq: '#0E7490',
  }
  const color = colors[category.key]
  const icon = icons[iconKey](color)
  const brand = escapeXml(product.brandTitle.toUpperCase())
  const catTitle = escapeXml(
    category.title.toUpperCase().replace(' Y ', ' · '),
  )
  const pillWidth = Math.max(132, brand.length * 16 + 44)

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600" role="img" aria-label="${escapeXml(`${product.name} — ${product.brandTitle}`)}">
  <defs>
    <pattern id="dots" width="18" height="18" patternUnits="userSpaceOnUse">
      <circle cx="2" cy="2" r="2.2" fill="${color}" opacity=".18"/>
    </pattern>
    <pattern id="grid" width="60" height="60" patternUnits="userSpaceOnUse">
      <path d="M60 0 H0 V60" fill="none" stroke="#181B19" stroke-opacity=".05" stroke-width="1"/>
    </pattern>
  </defs>
  <rect width="800" height="600" fill="#F0F2EE"/>
  <rect width="800" height="600" fill="url(#grid)"/>
  <rect x="0" y="0" width="330" height="600" fill="url(#dots)"/>
  <path d="M-40 548 L840 368" stroke="${color}" stroke-opacity=".1" stroke-width="52"/>
  <rect x="372" y="64" width="372" height="472" rx="52" fill="${color}"/>
  <circle cx="558" cy="300" r="168" fill="#fff" opacity=".08"/>
  <circle cx="558" cy="300" r="168" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="2" stroke-dasharray="4 10"/>
  <g transform="translate(438 180) scale(2)">${icon}
  </g>
  <rect x="56" y="56" width="${pillWidth}" height="54" rx="27" fill="${color}"/>
  <text x="${56 + pillWidth / 2}" y="91" text-anchor="middle" font-family="'Segoe UI', 'Helvetica Neue', Arial, sans-serif" font-size="23" font-weight="700" fill="#FFFFFF" letter-spacing="1.5">${brand}</text>
  <text x="58" y="170" font-family="'Segoe UI', 'Helvetica Neue', Arial, sans-serif" font-size="21" font-weight="700" fill="${color}" letter-spacing="2.5">${catTitle}</text>
  <text x="58" y="206" font-family="'Segoe UI', 'Helvetica Neue', Arial, sans-serif" font-size="17" font-weight="500" fill="#4F5A54">Ferretería general</text>
  <text x="58" y="512" font-family="Consolas, 'Courier New', monospace" font-size="22" font-weight="700" fill="#333B36" letter-spacing="2">${escapeXml(product.sku)}</text>
  <text x="58" y="542" font-family="'Segoe UI', 'Helvetica Neue', Arial, sans-serif" font-size="17" fill="#6A746E">La Tuerca · Santiago de Chile</text>
</svg>
`
  writeFileSync(resolve(outDir, `${product.slug}.svg`), svg, 'utf8')
}

console.log(`Generadas ${products.length} ilustraciones SVG en ${outDir}`)
