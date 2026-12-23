# La Tuerca — Catálogo digital

Sitio web estático del catálogo de **La Tuerca**, ferretería general en Maipú, Santiago de Chile.
Construido con [Astro](https://astro.build) y contenido gestionado en [Sanity](https://www.sanity.io).

- **200 productos** reales de ferretería en 10 rubros y 35 marcas.
- Precios en pesos chilenos (CLP) con formato `$ 12.990`.
- Catálogo con búsqueda instantánea (por nombre, marca o SKU), filtros por rubro, filtro de ofertas y ordenamiento, todo del lado del cliente y con URLs compartibles (`?q=`, `?categoria=`, `?oferta=1`, `?orden=`).
- Páginas de rubro, fichas de producto con Portable Text, productos relacionados, datos estructurados JSON-LD, sitemap y `robots.txt`.
- Consultas a Sanity en tiempo de build, sin JavaScript de terceros en el navegador.
- Imágenes: si el producto tiene `mainImage` en Sanity se usa el CDN de Sanity; si no, se usa la ilustración SVG local en `public/images/products/<slug>.svg`.

## Estructura

```text
/                  Sitio Astro (frontend)
  src/
    components/    Header, Footer, ProductCard, CategoryCard, CatalogExplorer, Icon, etc.
    layouts/       BaseLayout (SEO, Open Graph, JSON-LD, skip link)
    lib/           Cliente Sanity, consultas GROQ tipadas, tipos, formato CLP
    pages/         Inicio, /catalogo/, /categorias/, /categorias/[slug]/, /producto/[slug]/, 404
    styles/        Tokens de diseño y estilos globales
  public/
    fonts/         Fuentes autoalojadas (WOFF2)
    images/        Ilustraciones SVG de productos y OG por defecto
  scripts/         Generadores de seed, ilustraciones SVG y OG
  sanity/          Sanity Studio + esquemas + seed.json
```

## Puesta en marcha

Requisitos: Node.js 22+.

```sh
npm install
cp .env.example .env   # completar PUBLIC_SANITY_PROJECT_ID y PUBLIC_SANITY_DATASET
npm run dev            # http://localhost:4321
npm run build          # genera dist/
npm run preview        # sirve dist/ localmente
```

Variables públicas del frontend (`.env`):

```env
PUBLIC_SANITY_PROJECT_ID=oytp6ftd
PUBLIC_SANITY_DATASET=production
```

Las credenciales de escritura viven solo en `sanity/.env.local` (ignorado por git) y nunca se exponen al navegador. El frontend solo lee el dataset público durante el build.

## Sanity Studio

```sh
cd sanity
npm install
npm run dev            # http://localhost:3333
```

El Studio incluye los tipos `product`, `category`, `brand` y `siteSettings` (singleton), con textos de interfaz en español. El dataset `production` ya está cargado con 200 productos, 10 categorías, 35 marcas y la configuración del sitio.

Para regenerar el seed o las ilustraciones desde la raíz:

```sh
node scripts/generate-seed.mjs            # sanity/seed.json
node scripts/generate-product-images.mjs  # public/images/products/*.svg
node scripts/generate-og.mjs              # public/images/og-default.png
```

## Contenido e imágenes

El proyecto Sanity `oytp6ftd` está reclamado y el dataset `production` está cargado con 200 productos, 10 categorías, 35 marcas y la configuración del sitio.

Los 200 productos tienen `mainImage` en Sanity: 199 fotos de producto subidas al dataset y la imagen propia del martillo `LT-HM-001`. El frontend usa automáticamente el CDN de Sanity (`cdn.sanity.io`); las ilustraciones SVG locales en `public/images/products/` quedan como respaldo si un producto no tiene imagen.

## Notas de despliegue

- El dominio del sitio está configurado como `https://latuerca.cl` en `astro.config.mjs` y `src/lib/format.ts`; ajústalo si el dominio final es distinto.
- El build es completamente estático (214 páginas: inicio, catálogo, 10 rubros, índice de rubros, 200 productos y 404). No requiere servidor Node en producción.
- `sanity/schema.json` se genera con `sanity schema extract` y se usa para desplegar el esquema con `sanity schemas deploy` (ejecutar desde `sanity/` con el CLI local `node_modules/.bin/sanity`).

### Netlify y actualización automática

El repo incluye `netlify.toml` con el comando de build (`npm run build`), la carpeta de publicación (`dist`) y Node 22.

1. Subir el repositorio a GitHub/GitLab/Bitbucket y conectarlo en Netlify.
2. Configurar las variables de entorno del sitio en Netlify:
   - `PUBLIC_SANITY_PROJECT_ID=oytp6ftd`
   - `PUBLIC_SANITY_DATASET=production`
3. En Netlify: **Site configuration → Build & deploy → Build hooks**. Crear un hook para la rama `main` y copiar su URL.
4. En Sanity: **manage.sanity.io → proyecto `oytp6ftd` → API → Webhooks**. Crear un webhook con:
   - URL: la del build hook de Netlify.
   - Dataset: `production`.
   - Eventos: crear, actualizar y borrar.
   - Filtro GROQ para excluir borradores:
     ```groq
     _type in ["product", "category", "brand", "siteSettings"] && !(_id in path("drafts.**"))
     ```
5. Probar editando un producto en el Studio: Sanity llama al hook, Netlify ejecuta el build (~20–25 s) y publica los cambios.

En desarrollo (`npm run dev`) las consultas a Sanity no se cachean, por lo que los cambios se ven al refrescar. En build sí se cachean en memoria durante la generación del sitio.
