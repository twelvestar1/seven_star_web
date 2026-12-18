import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import {
  ArrowRightIcon,
  CaretLeftIcon,
  CaretRightIcon,
  FileTextIcon,
  MagnifyingGlassIcon,
  PlayCircleIcon,
  ChatsCircleIcon,
  UsersThreeIcon,
} from '@phosphor-icons/react'
import { AppShell } from '../../components/layout/AppShell'
import { PublicShell } from '../../components/layout/PublicShell'
import { Alert } from '../../components/ui/Alert'
import { Button } from '../../components/ui/Button'
import { Chip } from '../../components/ui/Chip'
import { EmptyState } from '../../components/ui/EmptyState'
import { toast } from '../../components/ui/Toast'
import { ListSkeleton } from '../../components/ui/PageSkeletons'
import { ApiError, api } from '../../lib/api'
import { useAuth } from '../../lib/auth'
import { cn } from '../../lib/cn'

type Resource = {
  id: string
  title: string
  description: string
  type: 'video' | 'document'
  category: string
  access: 'free' | 'premium'
  intro: string | null
  coverUrl: string | null
  tags: string[]
  url: string | null
  locked: boolean
}

type CareerGuide = {
  id: string
  title: string
  photoKey: string | null
  photoUrl?: string | null
  field: string
  description: string
  linkUrl?: string | null
}

function LibraryShell({ children }: { children: ReactNode }) {
  const { user } = useAuth()
  if (user) return <AppShell>{children}</AppShell>
  return (
    <PublicShell>
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
        {children}
      </div>
    </PublicShell>
  )
}

function categoryTone(category: string) {
  const key = category.toLowerCase()
  if (key.includes('design')) return 'text-warning'
  if (key.includes('tech') || key.includes('develop')) return 'text-info'
  if (key.includes('health') || key.includes('secure')) return 'text-teal'
  return 'text-brand'
}

function CareerGuideSection({
  careerGuides,
  fields,
}: {
  careerGuides: CareerGuide[]
  fields: string[]
}) {
  const activeFields = useMemo(
    () => fields.filter((f) => careerGuides.some((g) => g.field === f)),
    [fields, careerGuides],
  )
  const [fieldFilter, setFieldFilter] = useState<string>('all')
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const fieldScrollRef = useRef<HTMLDivElement>(null)
  const [canScrollLeft, setCanScrollLeft] = useState(false)
  const [canScrollRight, setCanScrollRight] = useState(false)

  const updateFieldScroll = useCallback(() => {
    const el = fieldScrollRef.current
    if (!el) return
    const max = el.scrollWidth - el.clientWidth
    setCanScrollLeft(el.scrollLeft > 4)
    setCanScrollRight(max > 4 && el.scrollLeft < max - 4)
  }, [])

  useEffect(() => {
    const el = fieldScrollRef.current
    if (!el) return
    updateFieldScroll()
    el.addEventListener('scroll', updateFieldScroll, { passive: true })
    const ro = new ResizeObserver(() => updateFieldScroll())
    ro.observe(el)
    return () => {
      el.removeEventListener('scroll', updateFieldScroll)
      ro.disconnect()
    }
  }, [updateFieldScroll, activeFields.length])

  function scrollFields(dir: -1 | 1) {
    const el = fieldScrollRef.current
    if (!el) return
    el.scrollBy({ left: dir * Math.min(220, el.clientWidth * 0.7), behavior: 'smooth' })
  }

  const visible = useMemo(() => {
    if (fieldFilter === 'all') return careerGuides
    return careerGuides.filter((g) => g.field === fieldFilter)
  }, [careerGuides, fieldFilter])

  if (careerGuides.length === 0) {
    return (
      <section className="mt-14">
        <div className="flex items-end justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-semibold text-ink">
              Career Guide
            </h2>
            <p className="mt-1 text-sm text-ink-muted">
              Discover and explore Alternative Career Pathways and A Day in the
              Life of a Professional.
            </p>
          </div>
        </div>
        <EmptyState
          className="mt-4"
          title="Career Guide coming soon"
          description="We're adding pathways and day-in-the-life stories. Check back shortly."
        />
      </section>
    )
  }

  return (
    <section className="mt-14">
      <div className="relative overflow-hidden rounded-2xl border border-line bg-surface">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(31,122,108,0.1),transparent_50%),radial-gradient(ellipse_at_bottom_right,rgba(33,20,58,0.06),transparent_55%)]"
        />
        <div className="relative p-5 sm:p-7 md:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="max-w-lg">
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-teal-subtle text-teal">
                <UsersThreeIcon className="h-5 w-5" weight="duotone" />
              </div>
              <h2 className="mt-3 font-display text-xl font-semibold text-ink md:text-2xl">
                Career Guide
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">
                Discover and explore Alternative Career Pathways and A Day in
                the Life of a Professional.
              </p>
            </div>
            <p className="rounded-md border border-line bg-paper/80 px-3 py-1.5 text-xs font-semibold text-ink-muted">
              {careerGuides.length} guide{careerGuides.length === 1 ? '' : 's'}
              {activeFields.length > 0
                ? ` · ${activeFields.length} field${activeFields.length === 1 ? '' : 's'}`
                : ''}
            </p>
          </div>

          {activeFields.length > 1 ? (
            <div className="relative mt-6">
              {canScrollLeft ? (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 left-0 z-10 w-10 bg-linear-to-r from-surface to-transparent"
                />
              ) : null}
              {canScrollRight ? (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 right-0 z-10 w-10 bg-linear-to-l from-surface to-transparent"
                />
              ) : null}
              {canScrollLeft ? (
                <button
                  type="button"
                  aria-label="Scroll fields left"
                  onClick={() => scrollFields(-1)}
                  className="absolute left-0 top-1/2 z-20 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-md border border-line bg-surface text-ink shadow-sm hover:bg-paper"
                >
                  <CaretLeftIcon className="h-4 w-4" weight="bold" />
                </button>
              ) : null}
              {canScrollRight ? (
                <button
                  type="button"
                  aria-label="Scroll fields right"
                  onClick={() => scrollFields(1)}
                  className="absolute right-0 top-1/2 z-20 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-md border border-line bg-surface text-ink shadow-sm hover:bg-paper"
                >
                  <CaretRightIcon className="h-4 w-4" weight="bold" />
                </button>
              ) : null}
              <div
                ref={fieldScrollRef}
                className="scrollbar-none flex gap-2 overflow-x-auto scroll-smooth px-1"
                role="tablist"
                aria-label="Filter Career Guide by field"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={fieldFilter === 'all'}
                  onClick={() => setFieldFilter('all')}
                  className={cn(
                    'shrink-0 rounded-md border px-3 py-1.5 text-sm font-semibold transition-colors',
                    fieldFilter === 'all'
                      ? 'border-brand bg-brand text-white'
                      : 'border-line bg-surface text-ink-muted hover:text-ink',
                  )}
                >
                  All fields
                </button>
                {activeFields.map((field) => {
                  const count = careerGuides.filter((g) => g.field === field).length
                  return (
                    <button
                      key={field}
                      type="button"
                      role="tab"
                      aria-selected={fieldFilter === field}
                      onClick={() => setFieldFilter(field)}
                      className={cn(
                        'shrink-0 rounded-md border px-3 py-1.5 text-sm font-semibold transition-colors',
                        fieldFilter === field
                          ? 'border-teal/40 bg-teal-subtle text-teal'
                          : 'border-line bg-surface text-ink-muted hover:text-ink',
                      )}
                    >
                      {field}
                      <span className="ml-1.5 text-xs opacity-70">{count}</span>
                    </button>
                  )
                })}
              </div>
            </div>
          ) : null}

          <ul className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {visible.map((guide, index) => {
              const expanded = expandedId === guide.id
              const longDescription = (guide.description ?? '').length > 140
              const href = guide.linkUrl?.trim() || null
              const cardClass =
                'group flex h-full flex-col overflow-hidden rounded-xl border border-line bg-surface/90 transition duration-200 hover:-translate-y-0.5 hover:border-teal/35 hover:shadow-[0_14px_36px_rgba(33,20,58,0.07)] animate-[fadeRise_450ms_ease-out]'
              const body = (
                <>
                  <div className="relative h-28 overflow-hidden bg-paper">
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-linear-to-br from-teal-subtle via-paper to-accent-subtle"
                    />
                    {guide.photoUrl ? (
                      <img
                        src={guide.photoUrl}
                        alt=""
                        className="absolute inset-0 h-full w-full object-cover opacity-90 transition duration-500 group-hover:scale-[1.03]"
                      />
                    ) : null}
                    <div className="absolute inset-x-0 bottom-0 h-16 bg-linear-to-t from-surface to-transparent" />
                  </div>

                  <div className="flex flex-1 flex-col px-4 pb-4 pt-3">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-teal">
                      {guide.field}
                    </p>
                    <h3 className="mt-1 font-display text-lg font-semibold leading-snug text-ink">
                      {guide.title}
                    </h3>
                    <p
                      className={cn(
                        'mt-2 flex-1 text-sm leading-relaxed text-ink-muted',
                        !expanded && 'line-clamp-3',
                      )}
                    >
                      {guide.description}
                    </p>
                    {!href && longDescription ? (
                      <button
                        type="button"
                        className="mt-2 self-start text-sm font-semibold text-brand hover:underline"
                        onClick={() =>
                          setExpandedId((id) => (id === guide.id ? null : guide.id))
                        }
                      >
                        {expanded ? 'Show less' : 'Read more'}
                      </button>
                    ) : null}
                  </div>
                </>
              )
              return (
                <li
                  key={guide.id}
                  style={{ animationDelay: `${Math.min(index, 8) * 40}ms` }}
                >
                  {href ? (
                    <a
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={cardClass}
                    >
                      {body}
                    </a>
                  ) : (
                    <div className={cardClass}>{body}</div>
                  )}
                </li>
              )
            })}
          </ul>

          {visible.length === 0 ? (
            <p className="mt-6 text-sm text-ink-muted">
              No guides in this field yet.
            </p>
          ) : null}
        </div>
      </div>
    </section>
  )
}

function ResourceCard({ resource }: { resource: Resource }) {
  const blurb = resource.intro || resource.description
  const short =
    blurb.length > 110 ? `${blurb.slice(0, 107).trimEnd()}…` : blurb

  return (
    <li>
      <Link
        to={`/resources/${resource.id}`}
        className="group flex h-full flex-col overflow-hidden rounded-xl border border-line bg-surface shadow-[0_1px_0_rgba(33,20,58,0.04)] transition duration-200 hover:-translate-y-0.5 hover:border-brand/35 hover:shadow-[0_16px_40px_rgba(33,20,58,0.08)]"
      >
        <div className="relative aspect-[16/10] overflow-hidden bg-paper">
          {resource.coverUrl ? (
            <img
              src={resource.coverUrl}
              alt=""
              className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-linear-to-br from-accent-subtle via-paper to-teal-subtle">
              <span className="font-display text-3xl font-semibold text-brand/40">
                12
              </span>
            </div>
          )}
          <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
            <Chip
              tone={resource.access === 'free' ? 'success' : 'waiting'}
              className="bg-surface/95 backdrop-blur-sm"
            >
              {resource.access === 'free' ? 'Free' : 'Premium'}
            </Chip>
            {resource.locked ? (
              <Chip tone="neutral" className="bg-surface/95 backdrop-blur-sm">
                Locked
              </Chip>
            ) : null}
          </div>
          <div className="absolute bottom-3 right-3 inline-flex items-center gap-1 rounded-md bg-surface/95 px-2 py-1 text-[11px] font-semibold uppercase tracking-wide text-ink-muted backdrop-blur-sm">
            {resource.type === 'video' ? (
              <PlayCircleIcon className="h-3.5 w-3.5" weight="fill" />
            ) : (
              <FileTextIcon className="h-3.5 w-3.5" weight="fill" />
            )}
            {resource.type === 'video' ? 'Video' : 'Doc'}
          </div>
        </div>

        <div className="flex flex-1 flex-col p-4">
          <p
            className={cn(
              'text-xs font-semibold uppercase tracking-wide',
              categoryTone(resource.category),
            )}
          >
            {resource.category}
          </p>
          <h3 className="mt-1.5 font-display text-lg font-semibold leading-snug text-ink">
            {resource.title}
          </h3>
          <p className="mt-2 line-clamp-3 flex-1 text-sm text-ink-muted">
            {short}
          </p>
          {resource.tags?.length ? (
            <p className="mt-3 line-clamp-1 text-xs text-ink-subtle">
              {resource.tags.map((t) => `#${t}`).join(' ')}
            </p>
          ) : null}
          <div className="mt-4 flex items-center justify-between gap-2 border-t border-line pt-3">
            <span className="text-xs font-medium uppercase tracking-wide text-ink-muted">
              {resource.type === 'video' ? 'Video' : 'Document'}
            </span>
            <span className="text-sm font-semibold text-brand group-hover:underline">
              View details
            </span>
          </div>
        </div>
      </Link>
    </li>
  )
}

export function ResourcesDashboardPage() {
  const { user } = useAuth()
  const [mutError, setMutError] = useState<string | null>(null)
  const [flash, setFlash] = useState<string | null>(null)
  const [accessFilter, setAccessFilter] = useState<'all' | 'free' | 'premium'>(
    'all',
  )
  const [typeFilter, setTypeFilter] = useState<'all' | 'video' | 'document'>(
    'all',
  )
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<string>('all')

  const { data: dashData, isLoading: loading, error: queryError } = useQuery({
    queryKey: ['resources-dashboard'],
    queryFn: async () => {
      const [res, guides] = await Promise.all([
        api<{ resources: Resource[]; premium: boolean }>('/resources'),
        api<{ careerGuides: CareerGuide[]; fields: string[] }>('/career-guides'),
      ])
      return {
        resources: res.resources,
        premium: res.premium,
        careerGuides: guides.careerGuides,
        fields: guides.fields,
      }
    },
    staleTime: 5 * 60_000,
  })

  const resources = dashData?.resources ?? []
  const careerGuides = dashData?.careerGuides ?? []
  const fields = dashData?.fields ?? []
  const premium = dashData?.premium ?? false
  const error = mutError ?? (queryError instanceof ApiError ? queryError.message : queryError ? 'Could not load career resources.' : null)

  async function mentorshipInterest() {
    setFlash(null)
    try {
      const res = await api<{ next: string }>('/mentorship-interest', {
        method: 'POST',
        body: JSON.stringify({}),
      })
      setFlash(res.next)
      toast.success(res.next)
    } catch (err) {
      const message =
        err instanceof ApiError
          ? err.message
          : 'Could not save mentorship interest.'
      setMutError(message)
      toast.error(message)
    }
  }

  const categories = useMemo(() => {
    const set = new Set<string>()
    for (const r of resources) {
      if (r.category?.trim()) set.add(r.category.trim())
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b))
  }, [resources])

  const counts = useMemo(
    () => ({
      all: resources.length,
      free: resources.filter((r) => r.access === 'free').length,
      premium: resources.filter((r) => r.access === 'premium').length,
      video: resources.filter((r) => r.type === 'video').length,
      document: resources.filter((r) => r.type === 'document').length,
    }),
    [resources],
  )

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase()
    return resources.filter((r) => {
      if (accessFilter !== 'all' && r.access !== accessFilter) return false
      if (typeFilter !== 'all' && r.type !== typeFilter) return false
      if (category !== 'all' && r.category !== category) return false
      if (!q) return true
      const hay = [
        r.title,
        r.description,
        r.intro ?? '',
        r.category,
        ...(r.tags ?? []),
      ]
        .join(' ')
        .toLowerCase()
      return hay.includes(q)
    })
  }, [resources, accessFilter, typeFilter, category, query])

  return (
    <LibraryShell>
      <div className="animate-[fadeRise_450ms_ease-out]">
        <section className="relative overflow-hidden rounded-2xl border border-line bg-surface">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(124,92,191,0.14),transparent_55%),radial-gradient(ellipse_at_bottom_left,rgba(45,158,148,0.1),transparent_50%)]"
          />
          <div className="relative flex flex-col gap-6 p-6 sm:p-8 md:flex-row md:items-end md:justify-between">
            <div className="max-w-xl">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brand">
                Career library
              </p>
              <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
                Learn at your pace
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-ink-muted sm:text-base">
                Free and premium videos & documents — clear paths with coaching
                when you need a human guide.
              </p>
              {!loading ? (
                <p className="mt-4 text-xs font-medium text-ink-subtle">
                  {counts.all} item{counts.all === 1 ? '' : 's'}
                  {counts.free ? ` · ${counts.free} free` : ''}
                  {counts.premium ? ` · ${counts.premium} premium` : ''}
                </p>
              ) : null}
            </div>
            <div className="flex shrink-0 flex-wrap gap-2">
              {!premium ? (
                <Button to="/billing">Subscribe for premium</Button>
              ) : (
                <Chip tone="success">Premium active</Chip>
              )}
              {user?.role === 'student' ? (
                <Button variant="secondary" to="/student/coaching">
                  Request coaching
                </Button>
              ) : null}
            </div>
          </div>
        </section>

        {error ? (
          <Alert variant="danger" title="Something went wrong" className="mt-6">
            {error}
          </Alert>
        ) : null}
        {flash ? (
          <Alert variant="success" title="Saved" className="mt-6">
            {flash}
          </Alert>
        ) : null}

        {loading ? (
          <ListSkeleton count={6} />
        ) : (
          <>
            <section
              aria-label="Personal coaching and mentorship"
              className="relative mt-6 overflow-hidden rounded-2xl border-2 border-brand/45 bg-linear-to-br from-brand/15 via-surface to-teal/15 p-6 shadow-[0_10px_30px_-12px_rgba(124,92,191,0.35)] md:p-8"
            >
              <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
                <div className="max-w-xl">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-brand text-white shadow-sm">
                      <ChatsCircleIcon className="h-5 w-5" weight="fill" />
                    </span>
                    <span className="inline-flex items-center rounded-full bg-brand/15 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-brand">
                      1-on-1 Mentorship
                    </span>
                  </div>
                  <h2 className="mt-3 font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
                    Personal Coaching & Mentorship
                  </h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-ink-muted sm:text-base">
                    Get personalised 1-on-1 help from 12 Star mentors to stand out
                    and land your next opportunity. We follow up by email with next
                    steps.
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {['Interview Prep', 'LinkedIn Refresh', 'Resume Review'].map(
                      (service) => (
                        <span
                          key={service}
                          className="inline-flex items-center rounded-full border border-brand/25 bg-surface/90 px-3 py-1 text-xs font-semibold text-ink"
                        >
                          {service}
                        </span>
                      ),
                    )}
                  </div>
                </div>
                <div className="flex shrink-0 flex-col gap-2.5 sm:flex-row md:flex-col lg:flex-row">
                  <Button
                    type="button"
                    className="!bg-brand !text-white !shadow-md hover:!bg-brand/90"
                    onClick={() => void mentorshipInterest()}
                  >
                    Request 1-on-1 Mentorship
                    <ArrowRightIcon className="h-4 w-4" weight="bold" />
                  </Button>
                  {user?.role === 'student' ? (
                    <Button variant="secondary" to="/student/coaching">
                      Book coaching session
                    </Button>
                  ) : null}
                </div>
              </div>
            </section>

            <div className="mt-8 space-y-4">
              <div className="relative">
                <MagnifyingGlassIcon
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
                  weight="bold"
                />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search titles, topics, tags…"
                  className="w-full rounded-lg border border-line bg-surface py-2.5 pl-10 pr-3 text-sm text-ink outline-none transition focus:border-brand/40 focus:ring-2 focus:ring-brand/15"
                  aria-label="Search resources"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {(
                  [
                    ['all', 'All content', counts.all],
                    ['free', 'Free', counts.free],
                    ['premium', 'Premium', counts.premium],
                  ] as const
                ).map(([value, label, count]) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setAccessFilter(value)}
                    className={cn(
                      'rounded-md border px-3 py-1.5 text-sm font-semibold transition-colors',
                      accessFilter === value
                        ? 'border-brand/30 bg-accent-subtle text-brand'
                        : 'border-line bg-surface text-ink-muted hover:text-ink',
                    )}
                  >
                    {label}
                    <span className="ml-1.5 text-xs font-medium opacity-70">
                      {count}
                    </span>
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {(
                  [
                    ['all', 'Any type'],
                    ['video', 'Videos'],
                    ['document', 'Documents'],
                  ] as const
                ).map(([value, label]) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setTypeFilter(value)}
                    className={cn(
                      'rounded-md px-2.5 py-1 text-xs font-semibold transition-colors',
                      typeFilter === value
                        ? 'bg-brand text-white'
                        : 'bg-paper text-ink-muted hover:text-ink',
                    )}
                  >
                    {label}
                  </button>
                ))}
                {categories.length > 1 ? (
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="ml-auto rounded-md border border-line bg-surface px-2.5 py-1.5 text-xs font-semibold text-ink outline-none focus:border-brand/40"
                    aria-label="Filter by category"
                  >
                    <option value="all">All categories</option>
                    {categories.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                ) : null}
              </div>
            </div>

            <section className="mt-6">
              {visible.length === 0 ? (
                <EmptyState
                  className="mt-4"
                  title={
                    resources.length === 0
                      ? 'Library is empty for now'
                      : 'No matches'
                  }
                  description={
                    resources.length === 0
                      ? 'Staff publish free and premium items from the admin Career content area.'
                      : 'Try another filter or clear your search.'
                  }
                />
              ) : (
                <ul className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                  {visible.map((r) => (
                    <ResourceCard key={r.id} resource={r} />
                  ))}
                </ul>
              )}
            </section>

            <CareerGuideSection careerGuides={careerGuides} fields={fields} />
          </>
        )}
      </div>
    </LibraryShell>
  )
}
