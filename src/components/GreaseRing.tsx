/** The next step, circled in grease pencil the way a first AD marks a stripboard. */
export function GreaseRing() {
  return (
    <svg
      aria-hidden="true"
      className="pointer-events-none absolute -top-1 -left-1.5 h-[calc(100%+8px)] w-[calc(100%+12px)] text-grease"
      viewBox="0 0 100 60"
      preserveAspectRatio="none"
    >
      <path
        d="M58 3 C 88 2, 99 16, 97 32 S 74 58, 42 57 S 1 48, 2 28 S 28 1, 70 5"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.6"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  )
}
