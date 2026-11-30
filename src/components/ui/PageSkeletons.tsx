import { Skeleton } from './Skeleton'

export function DashboardSkeleton() {
  return (
    <div className="mt-6 space-y-8">
      <div className="grid gap-3 sm:grid-cols-3">
        {Array.from({ length: 3 }, (_, i) => (
          <Skeleton key={i} variant="card" className="h-20" />
        ))}
      </div>
      <Skeleton variant="card" className="h-36" />
      <div className="space-y-3">
        {Array.from({ length: 4 }, (_, i) => (
          <Skeleton key={i} variant="card" className="h-16" />
        ))}
      </div>
    </div>
  )
}

export function DetailSkeleton() {
  return (
    <div className="mt-8 max-w-3xl space-y-6">
      <div className="space-y-3">
        <Skeleton variant="title" className="w-2/3" />
        <Skeleton variant="text" className="w-1/3" />
      </div>
      <div className="rounded-lg border border-line bg-surface p-4 md:p-6 space-y-4">
        <Skeleton variant="text" className="w-1/4" />
        <Skeleton lines={4} />
      </div>
      <div className="rounded-lg border border-line bg-surface p-4 md:p-6 space-y-4">
        <Skeleton variant="text" className="w-1/4" />
        <Skeleton lines={3} />
      </div>
      <div className="flex gap-2">
        <Skeleton variant="text" className="h-6 w-16 rounded-full" />
        <Skeleton variant="text" className="h-6 w-20 rounded-full" />
        <Skeleton variant="text" className="h-6 w-14 rounded-full" />
      </div>
    </div>
  )
}

export function ListSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="mt-8 space-y-3">
      {Array.from({ length: count }, (_, i) => (
        <Skeleton key={i} variant="card" className="h-18" />
      ))}
    </div>
  )
}

export function ProfileSkeleton() {
  return (
    <div className="mt-8 max-w-3xl space-y-6">
      <div className="flex items-center gap-4">
        <Skeleton variant="circle" className="h-16 w-16" />
        <div className="flex-1 space-y-2">
          <Skeleton variant="title" className="w-1/3" />
          <Skeleton variant="text" className="w-1/2" />
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="space-y-2">
            <Skeleton variant="text" className="w-1/3" />
            <Skeleton variant="text" className="w-full" />
          </div>
        ))}
      </div>
      <div className="space-y-3">
        {Array.from({ length: 3 }, (_, i) => (
          <Skeleton key={i} variant="card" className="h-16" />
        ))}
      </div>
    </div>
  )
}
