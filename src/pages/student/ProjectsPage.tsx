import { AppShell } from '../../components/layout/AppShell'
import { Card } from '../../components/ui/Card'
import { Chip } from '../../components/ui/Chip'
import { PageHeader } from '../../components/ui/PageHeader'

const PROJECTS = [
  {
    id: 'p1',
    title: 'Junior UX research assistant',
    company: 'Northline Digital',
    compensation: 'Paid',
    status: 'open' as const,
  },
  {
    id: 'p2',
    title: 'STEM outreach workshop helper',
    company: 'Rivercity Science Hub',
    compensation: 'Volunteer',
    status: 'open' as const,
  },
]

export function ProjectsPage() {
  return (
    <AppShell>
      <PageHeader
        title="Projects"
        description="Real company briefs you can start — parent approval required if you are under 18."
      />

      <ul className="mt-8 space-y-4">
        {PROJECTS.map((p) => (
          <li key={p.id}>
            <Card
              title={p.title}
              description={`${p.company} · ${p.compensation}`}
              href={`/student/projects/${p.id}`}
              meta={<Chip tone="active">Open</Chip>}
            />
          </li>
        ))}
      </ul>
    </AppShell>
  )
}
