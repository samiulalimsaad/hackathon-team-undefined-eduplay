import { useState } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { deleteCareerPath, useCareerPaths } from '../../api/useCareerPaths'
import { CareerPathCard } from './CareerPathCard'
import { CareerPathDeleteModal } from './CareerPathDeleteModal'

/**
 * "My Career Paths" section — reused verbatim on Home and Profile. Owns its
 * own loading/error/empty states plus the delete-confirmation flow.
 */
export function CareerPathsList() {
  const { data, error, isLoading, mutate } = useCareerPaths()
  const navigate = useNavigate()
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)

  const careerPaths = data?.careerPaths ?? []
  const pendingDeletePath = careerPaths.find((path) => path.id === deletingId) ?? null

  const handleConfirmDelete = async () => {
    if (!deletingId) return
    setIsDeleting(true)
    try {
      await deleteCareerPath(deletingId)
      await mutate()
      setDeletingId(null)
    } finally {
      setIsDeleting(false)
    }
  }

  if (isLoading) {
    return <p className="animate-pulse text-sm text-cream/70">Loading career paths…</p>
  }

  if (error) {
    return (
      <p className="rounded-lg border border-red-900/60 bg-red-950/40 px-4 py-3 text-sm text-red-300">
        Failed to load career paths.
      </p>
    )
  }

  if (careerPaths.length === 0) {
    return (
      <p className="text-center text-sm text-cream/70">
        No career paths yet — grow one to explore roles and skills to learn.
      </p>
    )
  }

  return (
    <>
      <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 sm:gap-12 lg:grid-cols-3">
        {careerPaths.map((path) => (
          <CareerPathCard
            key={path.id}
            path={path}
            onOpen={() => navigate({ to: '/grow-career', search: { pathId: path.id } })}
            onDelete={() => setDeletingId(path.id)}
          />
        ))}
      </div>
      <CareerPathDeleteModal
        open={pendingDeletePath !== null}
        pathTitle={pendingDeletePath?.title ?? ''}
        deleting={isDeleting}
        onCancel={() => setDeletingId(null)}
        onConfirm={() => void handleConfirmDelete()}
      />
    </>
  )
}

export default CareerPathsList
