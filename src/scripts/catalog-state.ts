export interface CatalogState {
  q: string
  category: string
  offer: boolean
  sort: string
  limit: number
}

export const CATALOG_PAGE_SIZE = 24

interface ApplyOptions {
  syncSearch?: boolean
}

const normalize = (value: string) =>
  value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')

export const parseCatalogStateFromRoot = (root: ParentNode, search: string): CatalogState => {
  const params = new URLSearchParams(search)
  const q = (params.get('q') ?? '').trim()
  const categoryValues = Array.from(
    root.querySelectorAll<HTMLElement>('[data-category-value]'),
  ).map((chip) => chip.dataset.categoryValue ?? '')
  const paramCategory = params.get('categoria')
  const category =
    paramCategory && categoryValues.includes(paramCategory) ? paramCategory : 'todas'
  const offer = params.get('oferta') === '1'
  const sortValues = Array.from(
    root.querySelectorAll<HTMLOptionElement>('[data-catalog-sort] option'),
  ).map((option) => option.value)
  const paramSort = params.get('orden')
  const sort = paramSort && sortValues.includes(paramSort) ? paramSort : 'relevancia'
  return {q, category, offer, sort, limit: CATALOG_PAGE_SIZE}
}

export const applyCatalogState = (
  root: HTMLElement,
  state: CatalogState,
  options: ApplyOptions = {},
) => {
  const grid = root.querySelector<HTMLElement>('[data-catalog-grid]')
  if (!grid) return
  const cards = Array.from(grid.querySelectorAll<HTMLElement>('[data-product]'))
  const searchInput = root.querySelector<HTMLInputElement>('[data-catalog-search]')
  const clearSearchBtn = root.querySelector<HTMLButtonElement>('[data-clear-search]')
  const sortSelect = root.querySelector<HTMLSelectElement>('[data-catalog-sort]')
  const categoryChips = Array.from(
    root.querySelectorAll<HTMLButtonElement>('[data-category-value]'),
  )
  const categorySelect = root.querySelector<HTMLSelectElement>('[data-category-select]')
  const offerToggle = root.querySelector<HTMLButtonElement>('[data-catalog-offer]')
  const countEl = root.querySelector<HTMLElement>('[data-results-count]')
  const clearFiltersBtn = root.querySelector<HTMLButtonElement>('[data-clear-filters]')
  const emptyState = root.querySelector<HTMLElement>('[data-catalog-empty]')
  const moreWrap = root.querySelector<HTMLElement>('[data-catalog-more-wrap]')
  const loadMoreBtn = root.querySelector<HTMLButtonElement>('[data-load-more]')
  const moreHint = root.querySelector<HTMLElement>('[data-more-hint]')

  const total = cards.length
  const tokens = normalize(state.q)
    .split(/\s+/)
    .filter(Boolean)
  const matches: HTMLElement[] = []

  cards.forEach((card) => {
    const search = normalize(card.dataset.search ?? '')
    const matchesQuery = tokens.length === 0 || tokens.every((token) => search.includes(token))
    const matchesCategory =
      state.category === 'todas' || card.dataset.category === state.category
    const matchesOffer = !state.offer || card.dataset.offer === '1'
    if (matchesQuery && matchesCategory && matchesOffer) matches.push(card)
  })

  const byName = (a: HTMLElement, b: HTMLElement) =>
    (a.dataset.name ?? '').localeCompare(b.dataset.name ?? '', 'es', {sensitivity: 'base'})

  if (state.sort === 'precio-asc') {
    matches.sort((a, b) => Number(a.dataset.price) - Number(b.dataset.price) || byName(a, b))
  } else if (state.sort === 'precio-desc') {
    matches.sort((a, b) => Number(b.dataset.price) - Number(a.dataset.price) || byName(a, b))
  } else if (state.sort === 'nombre') {
    matches.sort(byName)
  } else {
    matches.sort((a, b) => Number(a.dataset.index) - Number(b.dataset.index))
  }

  const count = matches.length
  const shown = Math.min(count, state.limit)
  const hasFilters = Boolean(state.q) || state.category !== 'todas' || state.offer

  cards.forEach((card) => {
    card.hidden = true
  })
  matches.forEach((card) => grid.appendChild(card))
  matches.slice(0, shown).forEach((card) => {
    card.hidden = false
  })

  if (countEl) {
    if (count === 0) {
      countEl.textContent = 'Sin resultados'
    } else if (!hasFilters && shown < total) {
      countEl.textContent = `Mostrando ${shown} de ${total} productos`
    } else if (!hasFilters && shown === total) {
      countEl.textContent = `Mostrando los ${total} productos`
    } else if (count === 1) {
      countEl.textContent = `Mostrando 1 producto de ${total}`
    } else if (shown < count) {
      countEl.textContent = `Mostrando ${shown} de ${count} resultados`
    } else {
      countEl.textContent = `Mostrando ${count} de ${total} productos`
    }
  }

  const remaining = count - shown
  if (moreWrap) moreWrap.hidden = remaining <= 0
  if (loadMoreBtn && moreHint && remaining > 0) {
    const nextChunk = Math.min(CATALOG_PAGE_SIZE, remaining)
    loadMoreBtn.textContent = `Ver ${nextChunk} productos más`
    moreHint.textContent = `Mostrando ${shown} de ${count}. Quedan ${remaining} productos por ver.`
  }

  if (emptyState) emptyState.hidden = count !== 0
  if (clearFiltersBtn) clearFiltersBtn.hidden = !hasFilters
  if (clearSearchBtn) clearSearchBtn.hidden = !state.q
  if (sortSelect) sortSelect.value = state.sort
  if (categorySelect) categorySelect.value = state.category
  if (searchInput && options.syncSearch) searchInput.value = state.q

  categoryChips.forEach((chip) => {
    chip.setAttribute('aria-pressed', String(chip.dataset.categoryValue === state.category))
  })
  if (offerToggle) offerToggle.setAttribute('aria-pressed', String(state.offer))

  const doc = root.ownerDocument
  const navCatalog = doc.querySelector<HTMLAnchorElement>('.site-header [data-nav="catalog"]')
  const navOffers = doc.querySelector<HTMLAnchorElement>('.site-header [data-nav="offers"]')
  if (navCatalog && navOffers) {
    navOffers.classList.toggle('active', state.offer)
    navCatalog.classList.toggle('active', !state.offer)
    if (state.offer) {
      navOffers.setAttribute('aria-current', 'page')
      navCatalog.removeAttribute('aria-current')
    } else {
      navCatalog.setAttribute('aria-current', 'page')
      navOffers.removeAttribute('aria-current')
    }
  }
}
