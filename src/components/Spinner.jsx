import { Loader2 } from 'lucide-react'

/**
 * Loading spinner shown while a request is in-flight.
 * `label` lets us reuse it inside buttons and full-size loaders.
 */
export default function Spinner({ className = 'h-4 w-4', label }) {
  return (
    <>
      <Loader2 className={`animate-spin ${className}`} />
      {label ? <span>{label}</span> : null}
    </>
  )
}
