import { Code2 } from 'lucide-react'

export default function Footer() {
  return (
    <footer className="mt-10 flex justify-center pb-8">
      <div className="glass glass-soft glass-highlight flex items-center gap-2.5 rounded-full px-5 py-2.5 text-xs sm:text-sm">
        <Code2 className="h-4 w-4 text-brand" />
        <span className="text-white/80">Developer:</span>
        <span className="font-semibold text-white">Muzammil Khan</span>
      </div>
    </footer>
  )
}
