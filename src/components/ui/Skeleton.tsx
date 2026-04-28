export function Skeleton({ className = '' }: { className?: string }) {
  return (
    <div className={`animate-pulse bg-gray-100 rounded ${className}`} />
  )
}

export function TaskSkeleton() {
  return (
    <div className="flex flex-col gap-2 p-3 border border-gray-100 rounded-lg">
      <Skeleton className="h-4 w-3/4" />
      <Skeleton className="h-3 w-1/2" />
    </div>
  )
}

export function PanelSkeleton() {
  return (
    <div className="flex flex-col gap-3 p-4">
      {[...Array(4)].map((_, i) => <TaskSkeleton key={i} />)}
    </div>
  )
}
