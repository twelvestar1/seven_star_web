import { useMemo, useState } from 'react'
import { AppShell } from '../../components/layout/AppShell'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { Chip } from '../../components/ui/Chip'
import { EmptyState } from '../../components/ui/EmptyState'
import { Input } from '../../components/ui/Input'
import { PageHeader } from '../../components/ui/PageHeader'
import { Select } from '../../components/ui/Select'
import { DUMMY_PROJECTS } from '../../data/dummy'
import { USE_DUMMY_DATA } from '../../lib/config'

export function ProjectsPage() {
  const projects = USE_DUMMY_DATA ? DUMMY_PROJECTS : []
  const [query, setQuery] = useState('')
  const [field, setField] = useState('')

  const fields = useMemo(
    () => Array.from(new Set(projects.map((p) => p.field))).sort(),
    [projects],
  )

  const filtered = projects.filter((p) => {
    const q = query.trim().toLowerCase()
    const matchesQuery =
      !q ||
      p.title.toLowerCase().includes(q) ||
      p.company.toLowerCase().includes(q) ||
      p.description.toLowerCase().includes(q)
    const matchesField = !field || p.field === field
    return matchesQuery && matchesField
  })

  return (
    <AppShell>
      <PageHeader
        title="Project catalogue"
        description="Filter real company briefs. Under 18s need parent approval before starting."
      />

      <div className="mt-6 grid gap-4 sm:grid-cols-[1fr_12rem]">
        <Input
          label="Search"
          name="q"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Title, company, or keyword"
        />
        <Select
          label="Field"
          name="field"
          value={field}
          onChange={(e) => setField(e.target.value)}
          options={[
            { value: '', label: 'All fields' },
            ...fields.map((f) => ({ value: f, label: f })),
          ]}
        />
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          className="mt-8"
          title="No projects match"
          description="Try another field or clear your search."
          action={
            <Button
              type="button"
              variant="secondary"
              onClick={() => {
                setQuery('')
                setField('')
              }}
            >
              Clear filters
            </Button>
          }
        />
      ) : (
        <ul className="mt-8 space-y-4">
          {filtered.map((p) => (
            <li key={p.id}>
              <Card
                title={p.title}
                description={`${p.company} · ${p.field} · ${p.isPaid ? `Paid ${p.compensation}` : 'Unpaid'} · ${p.deadlineLabel}`}
                href={`/student/projects/${p.id}`}
                meta={
                  <Chip tone={p.isPaid ? 'success' : 'neutral'}>
                    {p.isPaid ? 'Paid' : 'Unpaid'}
                  </Chip>
                }
              >
                <div className="mt-3 flex flex-wrap gap-2">
                  {p.labels.map((label) => (
                    <Chip key={label} tone="neutral">
                      {label}
                    </Chip>
                  ))}
                </div>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </AppShell>
  )
}
