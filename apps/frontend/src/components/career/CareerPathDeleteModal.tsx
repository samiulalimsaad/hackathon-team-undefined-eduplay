import { GameButton, Modal } from '../ui-game'

interface CareerPathDeleteModalProps {
  open: boolean
  pathTitle: string
  onConfirm: () => void
  onCancel: () => void
  deleting?: boolean
}

/** Confirm-delete dialog for a saved career path. */
export function CareerPathDeleteModal({
  open,
  pathTitle,
  onConfirm,
  onCancel,
  deleting = false,
}: CareerPathDeleteModalProps) {
  return (
    <Modal open={open} onClose={onCancel} labelledBy="delete-career-path-title" className="max-w-sm space-y-4 p-6">
      <h2 id="delete-career-path-title" className="font-display text-lg font-bold text-cream">
        Delete career path?
      </h2>
      <p className="text-sm text-cream/70">
        This will permanently delete <span className="font-semibold text-cream">{pathTitle}</span> and all of its
        careers and skills.
      </p>
      <div className="flex justify-end gap-2">
        <GameButton variant="ghost" onClick={onCancel} disabled={deleting}>
          Cancel
        </GameButton>
        <GameButton variant="danger" onClick={onConfirm} disabled={deleting}>
          {deleting ? 'Deleting…' : 'Delete'}
        </GameButton>
      </div>
    </Modal>
  )
}

export default CareerPathDeleteModal
