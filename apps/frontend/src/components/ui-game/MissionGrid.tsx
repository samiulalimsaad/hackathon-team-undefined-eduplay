/**
 * Decorative hex/tech-grid backdrop for HUD-style pages. Pure CSS, no
 * interaction — sits above the app-wide `AnimatedBackground` but below
 * page content (`-z-[5]`), scoped to whichever page mounts it.
 */
export function MissionGrid() {
  const hexSvg = encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="56" height="100" viewBox="0 0 56 100">' +
      '<path d="M28 0 L56 25 L56 75 L28 100 L0 75 L0 25 Z" fill="none" stroke="rgb(var(--glow-primary))" stroke-opacity="0.35" stroke-width="1"/>' +
      '</svg>',
  )

  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 -z-[5] overflow-hidden opacity-[0.08]"
      style={{
        backgroundImage: `url("data:image/svg+xml,${hexSvg}")`,
        backgroundSize: '56px 100px',
        maskImage:
          'radial-gradient(ellipse 80% 60% at 50% 30%, black 40%, transparent 90%)',
        WebkitMaskImage:
          'radial-gradient(ellipse 80% 60% at 50% 30%, black 40%, transparent 90%)',
      }}
    />
  )
}
