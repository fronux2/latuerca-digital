import sharp from 'sharp'
import {mkdir} from 'node:fs/promises'

await mkdir('public/images', {recursive: true})

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <pattern id="dots" width="22" height="22" patternUnits="userSpaceOnUse">
      <circle cx="3" cy="3" r="2.4" fill="#F6F1E8" opacity=".13"/>
    </pattern>
    <pattern id="hazard" width="28" height="28" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)">
      <rect width="14" height="28" fill="#1C1917"/>
      <rect x="14" width="14" height="28" fill="#F5B82E"/>
    </pattern>
  </defs>

  <rect width="1200" height="630" fill="#1C1917"/>
  <rect width="1200" height="630" fill="url(#dots)"/>
  <circle cx="1010" cy="60" r="230" fill="#C2410C" opacity=".22"/>
  <circle cx="90" cy="590" r="180" fill="#F5B82E" opacity=".12"/>

  <!-- Logo -->
  <g transform="translate(78 72)">
    <rect width="84" height="84" rx="20" fill="#C2410C"/>
    <g fill="none" stroke="#FFFDF8" stroke-width="6.5" stroke-linejoin="round">
      <path d="M42 17 62 28.5v23L42 63 22 51.5v-23L42 17Z"/>
      <circle cx="42" cy="40" r="10"/>
    </g>
  </g>

  <text x="184" y="133" font-family="Arial Black, Arial, sans-serif" font-size="66" font-weight="900" letter-spacing="-2" fill="#FFFDF8">La Tuerca</text>
  <text x="188" y="168" font-family="Consolas, monospace" font-size="21" font-weight="700" letter-spacing="2.5" fill="#F5B82E">FERRETERÍA · MAIPÚ · SANTIAGO</text>

  <!-- Headline -->
  <text x="80" y="322" font-family="Arial Black, Arial, sans-serif" font-size="88" font-weight="900" letter-spacing="-3.5" fill="#FFFDF8">Todo para</text>
  <text x="80" y="412" font-family="Arial Black, Arial, sans-serif" font-size="88" font-weight="900" letter-spacing="-3.5" fill="#FFFDF8">construir y</text>
  <text x="80" y="502" font-family="Arial Black, Arial, sans-serif" font-size="88" font-weight="900" letter-spacing="-3.5" fill="#F5B82E">reparar.</text>

  <!-- Product count card -->
  <g transform="translate(806 190) rotate(4 160 125)">
    <rect x="0" y="0" width="320" height="250" rx="26" fill="#FCF9F3" stroke="#1C1917" stroke-width="4"/>
    <rect x="26" y="26" width="164" height="38" rx="9" fill="#F5B82E"/>
    <text x="108" y="52" text-anchor="middle" font-family="Consolas, monospace" font-size="19" font-weight="700" letter-spacing="1.5" fill="#1C1917">CATÁLOGO ONLINE</text>
    <text x="158" y="186" text-anchor="middle" font-family="Arial Black, Arial, sans-serif" font-size="138" font-weight="900" letter-spacing="-7" fill="#C2410C">200</text>
    <text x="158" y="228" text-anchor="middle" font-family="Arial Black, Arial, sans-serif" font-size="27" font-weight="900" letter-spacing="4" fill="#1C1917">PRODUCTOS</text>
  </g>

  <text x="80" y="562" font-family="Segoe UI, Arial, sans-serif" font-size="25" font-weight="600" fill="#F6F1E8" opacity=".82">Herramientas · Tornillería · Plomería · Electricidad · Pinturas · Jardín · Seguridad</text>

  <rect x="0" y="606" width="1200" height="24" fill="url(#hazard)"/>
</svg>`

await sharp(Buffer.from(svg)).png().toFile('public/images/og-default.png')
console.log('OG image generado en public/images/og-default.png')
