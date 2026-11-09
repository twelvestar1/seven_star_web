import { AppShell } from '../../components/layout/AppShell'
import { Chip } from '../../components/ui/Chip'
import { PageHeader } from '../../components/ui/PageHeader'

export function AdminUsersPage() {
  return (
    <AppShell>
      <PageHeader
        title="Users"
        description="Filter by role, status, and date — dense admin table (API wired next)."
      />

      <div className="mt-8 overflow-x-auto rounded-lg border border-line bg-surface">
        <table className="min-w-full text-left text-sm">
          <thead className="border-b border-line bg-paper text-xs font-semibold uppercase tracking-wide text-ink-muted">
            <tr>
              <th className="px-4 py-3">Username</th>
              <th className="px-4 py-3">Role</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody>
            <tr className="border-b border-line">
              <td className="px-4 py-3 font-medium text-ink">alex_student</td>
              <td className="px-4 py-3 text-ink-muted">Student</td>
              <td className="px-4 py-3">
                <Chip tone="success">Active</Chip>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </AppShell>
  )
}
