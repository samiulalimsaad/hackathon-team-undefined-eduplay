import type { CardFace } from '@eduplay/schemas'

interface CardFaceProps {
  face: CardFace
  className?: string
}

/** Renders a card face by its type — text, emoji, image, or icon. */
export function CardFaceRenderer({ face, className = '' }: CardFaceProps) {
  switch (face.type) {
    case 'text':
      return (
        <span className={`text-sm font-medium leading-tight text-center px-1 ${className}`}>
          {face.value}
        </span>
      )
    case 'emoji':
      return (
        <span className={`text-3xl leading-none ${className}`} role="img" aria-label={face.alt ?? face.value}>
          {face.value}
        </span>
      )
    case 'image':
      return (
        <img
          src={face.value}
          alt={face.alt ?? 'Card image'}
          className={`max-h-full max-w-full object-contain ${className}`}
          loading="lazy"
        />
      )
    case 'icon':
      // Icon type — render as styled text placeholder (extensible for icon libraries)
      return (
        <span className={`text-2xl font-bold text-primary ${className}`} aria-hidden="true">
          {face.value}
        </span>
      )
    default:
      return (
        <span className={`text-sm ${className}`}>
          {String(face.value)}
        </span>
      )
  }
}
