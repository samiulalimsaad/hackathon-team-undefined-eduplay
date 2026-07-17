import { createFileRoute, Outlet } from '@tanstack/react-router'

/** Layout route for everything under /grow-career — just an outlet; the list/map view lives in grow-career.index.tsx and creation in grow-career.new.tsx. */
export const Route = createFileRoute('/_authed/grow-career')({
  component: Outlet,
})
