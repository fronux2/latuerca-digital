import {applyCatalogState, parseCatalogStateFromRoot} from './catalog-state'

interface PreparationEvent extends Event {
  from: URL
  to: URL
  newDocument: Document
  loader: () => Promise<void>
  signal?: AbortSignal
}

const VIEW_TRANSITION_NAME = 'product-media'
const IMAGE_WAIT_LIMIT = 500
const TRANSITION_LOCK_LIMIT = 650

const win = window as Window & {__ltViewTransitionsReady?: boolean}

if (!win.__ltViewTransitionsReady) {
  win.__ltViewTransitionsReady = true

  const imageLoads = new Map<string, Promise<void>>()
  let releaseTimer: number | undefined

  const releaseTransitionLock = () => {
    if (releaseTimer !== undefined) window.clearTimeout(releaseTimer)
    releaseTimer = window.setTimeout(() => {
      document.documentElement.removeAttribute('data-vt-running')
      releaseTimer = undefined
    }, TRANSITION_LOCK_LIMIT)
  }

  const productSlugFromPath = (pathname: string) => {
    const match = pathname.match(/^\/producto\/([^/]+)\/?$/)
    if (!match) return undefined
    try {
      return decodeURIComponent(match[1])
    } catch {
      return match[1]
    }
  }

  const productSlugFromHref = (href: string) => {
    try {
      const url = new URL(href, window.location.href)
      if (url.origin !== window.location.origin) return undefined
      return productSlugFromPath(url.pathname)
    } catch {
      return undefined
    }
  }

  const findMedia = (root: ParentNode, slug: string) =>
    Array.from(root.querySelectorAll<HTMLImageElement>('img[data-product-media]')).find(
      (image) => image.dataset.productMedia === slug && !image.closest('[hidden]'),
    )

  const clearActive = (root: ParentNode) => {
    root.querySelectorAll<HTMLElement>('[data-vt-active]').forEach((element) => {
      element.style.removeProperty('view-transition-name')
      element.removeAttribute('data-vt-active')
    })
  }

  const activateMedia = (root: ParentNode, slug: string) => {
    clearActive(root)
    const media = findMedia(root, slug)
    if (!media) return undefined
    media.style.setProperty('view-transition-name', VIEW_TRANSITION_NAME)
    media.setAttribute('data-vt-active', '')
    return media
  }

  const mediaSrc = (media: HTMLImageElement) => {
    const attr = media.getAttribute('src')
    if (!attr) return ''
    try {
      return new URL(attr, window.location.href).href
    } catch {
      return attr
    }
  }

  const preloadImage = (src: string) => {
    if (!src) return Promise.resolve()
    let pending = imageLoads.get(src)
    if (!pending) {
      pending = new Promise<void>((resolve) => {
        const image = new Image()
        image.decoding = 'async'
        const finish = () => {
          if (typeof image.decode === 'function') {
            image
              .decode()
              .catch(() => undefined)
              .then(
                () => resolve(),
                () => resolve(),
              )
          } else {
            resolve()
          }
        }
        image.onload = finish
        image.onerror = () => resolve()
        image.src = src
      })
      imageLoads.set(src, pending)
    }
    return pending
  }

  const waitForImage = (src: string) => {
    if (!src) return Promise.resolve()
    return Promise.race([
      preloadImage(src),
      new Promise<void>((resolve) => window.setTimeout(resolve, IMAGE_WAIT_LIMIT)),
    ])
  }

  const productLinkFromEvent = (event: Event) => {
    const target = event.target
    if (!(target instanceof Element)) return undefined
    const link = target.closest<HTMLAnchorElement>('a[href]')
    if (!link) return undefined
    const slug = productSlugFromHref(link.href)
    return slug ? {link, slug} : undefined
  }

  const isModifiedClick = (event: Event) => {
    if (!(event instanceof MouseEvent)) return false
    return event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey
  }

  const isSecondaryPointer = (event: Event) => {
    if (!(event instanceof PointerEvent)) return false
    return event.button !== 0
  }

  const prepareIntent = (event: Event, activate: boolean) => {
    const intent = productLinkFromEvent(event)
    if (!intent) return
    const media = findMedia(document, intent.slug)
    if (!media) return
    if (media.dataset.productMediaSrc) void preloadImage(media.dataset.productMediaSrc)
    if (activate) activateMedia(document, intent.slug)
  }

  document.addEventListener('pointerover', (event) => prepareIntent(event, false), {passive: true})
  document.addEventListener('focusin', (event) => prepareIntent(event, false), {passive: true})
  document.addEventListener(
    'pointerdown',
    (event) => {
      if (isSecondaryPointer(event) || isModifiedClick(event)) return
      prepareIntent(event, true)
    },
    {passive: true},
  )
  document.addEventListener('touchstart', (event) => prepareIntent(event, true), {passive: true})
  document.addEventListener(
    'click',
    (event) => {
      if (isModifiedClick(event)) return
      prepareIntent(event, true)
    },
    {capture: true, passive: true},
  )

  document.addEventListener('astro:after-swap', () => {
    if (document.querySelector('[data-vt-active]')) {
      document.documentElement.setAttribute('data-vt-running', '')
    }
  })

  document.addEventListener('astro:page-load', () => {
    if (document.documentElement.hasAttribute('data-vt-running')) releaseTransitionLock()
  })

  document.addEventListener('astro:before-preparation', (event) => {
    const preparation = event as unknown as PreparationEvent
    const originalLoader = preparation.loader

    preparation.loader = async () => {
      await originalLoader()
      if (preparation.defaultPrevented || preparation.signal?.aborted) return

      // El catálogo es estático: aplica filtros/orden/paginación antes del swap
      // para que la captura nueva de la view transition coincida con la vista final.
      const destinationExplorer =
        preparation.newDocument.querySelector<HTMLElement>('[data-catalog-explorer]')
      if (destinationExplorer) {
        const catalogState = parseCatalogStateFromRoot(destinationExplorer, preparation.to.search)
        applyCatalogState(destinationExplorer, catalogState, {syncSearch: true})
      }

      const fromSlug = productSlugFromPath(preparation.from.pathname)
      const toSlug = productSlugFromPath(preparation.to.pathname)
      const destination = preparation.newDocument

      let sharedSlug: string | undefined
      if (toSlug && findMedia(document, toSlug) && findMedia(destination, toSlug)) {
        sharedSlug = toSlug
      } else if (fromSlug && findMedia(document, fromSlug) && findMedia(destination, fromSlug)) {
        sharedSlug = fromSlug
      }

      if (!sharedSlug) {
        clearActive(document)
        clearActive(destination)
        return
      }

      document.documentElement.setAttribute('data-vt-running', '')
      if (releaseTimer !== undefined) {
        window.clearTimeout(releaseTimer)
        releaseTimer = undefined
      }
      activateMedia(document, sharedSlug)
      const destinationMedia = activateMedia(destination, sharedSlug)
      if (destinationMedia) await waitForImage(mediaSrc(destinationMedia))
      releaseTransitionLock()
    }
  })
}
