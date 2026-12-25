export function Notice({ children, tone = 'info' }: { children: React.ReactNode; tone?: 'info' | 'error' }) {
  return (
    <p
      role={tone === 'error' ? 'alert' : 'status'}
      className={`max-w-prose rounded-sm px-3 py-2 text-sm ${tone === 'error' ? 'bg-paper-failed text-ink' : 'text-chalk-dim'}`}
    >
      {children}
    </p>
  )
}
