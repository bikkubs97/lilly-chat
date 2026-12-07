export default function LillyLoading({ label }: { label: string }) {
  return (
    <div role="status" className="flex flex-col items-center gap-3 text-sm text-slate-700">
      <svg
        viewBox="0 0 88 112"
        fill="none"
        className="lilly-loading-flower h-12 w-10 text-pink-600"
        aria-hidden="true"
      >
        <g stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2">
          <path d="M43 48C42 66 47 87 42 107" />
          <path d="M43 78C32 68 24 68 17 71c7 12 15 16 26 13M43 91c9-12 18-15 28-13-5 12-14 19-29 20" />
          <path d="M43 53C32 49 23 40 22 30c10 1 18 7 22 17-2-11 1-23 8-31 7 9 9 20 5 31 5-9 14-14 23-13-3 11-12 19-25 21" />
          <path d="M43 51c-9-4-15-10-17-18 9 1 14 5 18 13m11 5c8-4 13-10 15-17-8 0-14 4-18 12" />
          <path d="M43 53c3-6 7-10 13-13M43 55c-3-4-7-7-12-9M44 53l2-12" />
        </g>
        <circle cx="45" cy="53" r="2" fill="currentColor" />
      </svg>
      <span>{label}</span>
    </div>
  );
}
