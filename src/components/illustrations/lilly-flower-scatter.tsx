const flowers = [
  "left-[-0.4rem] top-[18rem] size-16 -rotate-12 sm:left-[3%] sm:size-20",
  "right-[1%] top-[11rem] size-14 rotate-12 sm:right-[5%] sm:size-[5.5rem]",
  "right-[-0.5rem] top-[43rem] hidden size-[4.5rem] rotate-[22deg] sm:block sm:right-[2%]",
  "left-[1%] top-[72rem] hidden size-[5.5rem] -rotate-[18deg] sm:block sm:left-[4%]",
  "right-[5%] top-[94rem] hidden size-16 rotate-[8deg] lg:block",
];

function LilyFlower() {
  return (
    <svg viewBox="0 0 88 112" fill="none" className="h-full w-full" aria-hidden="true">
      <g stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.7">
        <path d="M43 48C42 66 47 87 42 107" />
        <path d="M43 78C32 68 24 68 17 71c7 12 15 16 26 13M43 91c9-12 18-15 28-13-5 12-14 19-29 20" />
        <path d="M43 53C32 49 23 40 22 30c10 1 18 7 22 17-2-11 1-23 8-31 7 9 9 20 5 31 5-9 14-14 23-13-3 11-12 19-25 21" />
        <path d="M43 51c-9-4-15-10-17-18 9 1 14 5 18 13m11 5c8-4 13-10 15-17-8 0-14 4-18 12" />
        <path d="M43 53c3-6 7-10 13-13M43 55c-3-4-7-7-12-9M44 53l2-12" />
      </g>
      <circle cx="45" cy="53" r="2" fill="currentColor" />
    </svg>
  );
}

export default function LillyFlowerScatter() {
  return (
    <div className="lilly-flower-scatter" aria-hidden="true">
      {flowers.map((position, index) => (
        <span key={position} className={`lilly-flower lilly-flower-${index + 1} ${position}`}>
          <LilyFlower />
        </span>
      ))}
    </div>
  );
}
