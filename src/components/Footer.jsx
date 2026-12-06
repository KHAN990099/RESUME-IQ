import { Code2, Rocket } from 'lucide-react'

export default function Footer() {
  return (
    <footer className="mt-10 pb-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="glass glass-soft glass-highlight flex items-center gap-2.5 rounded-full px-5 py-2.5 text-xs sm:text-sm">
          <Code2 className="h-4 w-4 text-brand" />
          <span className="text-ink-soft">Developer:</span>
          <span className="font-semibold text-ink">Muzammil Khan</span>
        </div>

        <div className="glass glass-soft glass-highlight flex items-center gap-2.5 rounded-full px-5 py-2.5 text-xs sm:text-sm">
          <Rocket className="h-4 w-4 text-brand" />
          <span className="text-ink-soft">
            Built for <span className="font-semibold text-ink">MLH HackDays 3.0</span>
          </span>
        </div>
      </div>
    </footer>
  )
}
