interface IconProps {
  className?: string;
}

// Using strokeWidth 3 for 48x48 viewBox to match Lucide's visual weight when scaled down
const STROKE_WIDTH = 3;

export function FreeholdTownhouseIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 48 48" fill="none" className={className}>
      <path d="M6 22L16 12L26 22V38H6V22Z" stroke="currentColor" strokeWidth={STROKE_WIDTH} strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M22 22L32 12L42 22V38H22V22Z" stroke="currentColor" strokeWidth={STROKE_WIDTH} strokeLinecap="round" strokeLinejoin="round"/>
      <rect x="14" y="28" width="4" height="10" stroke="currentColor" strokeWidth={STROKE_WIDTH} strokeLinecap="round" strokeLinejoin="round"/>
      <rect x="30" y="28" width="4" height="10" stroke="currentColor" strokeWidth={STROKE_WIDTH} strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}

export function SemiDetachedIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 48 48" fill="none" className={className}>
      <path d="M8 22L24 10L40 22V38H8V22Z" stroke="currentColor" strokeWidth={STROKE_WIDTH} strokeLinecap="round" strokeLinejoin="round"/>
      <line x1="24" y1="10" x2="24" y2="38" stroke="currentColor" strokeWidth={STROKE_WIDTH} strokeLinecap="round" strokeLinejoin="round"/>
      <rect x="14" y="28" width="4" height="10" stroke="currentColor" strokeWidth={STROKE_WIDTH} strokeLinecap="round" strokeLinejoin="round"/>
      <rect x="30" y="28" width="4" height="10" stroke="currentColor" strokeWidth={STROKE_WIDTH} strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}

export function DetachedIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 48 48" fill="none" className={className}>
      <path d="M8 22L24 10L40 22V38H8V22Z" stroke="currentColor" strokeWidth={STROKE_WIDTH} strokeLinecap="round" strokeLinejoin="round"/>
      <rect x="22" y="28" width="4" height="10" stroke="currentColor" strokeWidth={STROKE_WIDTH} strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}
