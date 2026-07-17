import { Link } from '@tanstack/react-router'

interface BackLinkProps {
  to: string
  label?: string
}

/** Consistent "go back" affordance for pages reached via the Profile hub rather than the top nav. */
export function BackLink({ to, label = 'Back' }: BackLinkProps) {
  return (
    <Link
      to={to}
      className="group inline-flex items-center gap-1.5 text-sm font-medium text-cream/70 transition-colors hover:text-cream"
    >
      <span
        className="transition-transform duration-150 group-hover:-translate-x-0.5"
        aria-hidden="true"
      >
        ←
      </span>
      {label}
    </Link>
  )
}

export default BackLink
