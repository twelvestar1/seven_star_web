import { AppShell } from '../../components/layout/AppShell'
import { Chip } from '../../components/ui/Chip'
import { PageHeader } from '../../components/ui/PageHeader'

export function AdminCompaniesPage() {
  return (
    <AppShell>
      <PageHeader
        title="Companies"
        description="Verify new companies and manage suspension."
      />

      <div className="mt-8 overflow-x-auto rounded-lg border border-line bg-surface">
        <table className="min-w-full text-left text-sm">
          <thead className="border-b border-line bg-paper text-xs font-semibold uppercase tracking-wide text-ink-muted">
            <tr>
              <th className="px-4 py-3">Company</th>
              <th className="px-4 py-3">Verification</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="px-4 py-3 font-medium text-ink">Northline Digital</td>
              <td className="px-4 py-3">
                <Chip tone="waiting">Pending</Chip>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </AppShell>
  )
}
