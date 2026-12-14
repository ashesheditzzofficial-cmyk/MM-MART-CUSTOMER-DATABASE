interface MMMartLogoProps {
  compact?: boolean;
}

export function MMMartLogo({ compact = false }: MMMartLogoProps) {
  return (
    <div className="inline-flex items-center gap-3 shrink-0 select-none">
      <div className="w-9 h-9 rounded-lg bg-[#14532D] flex items-center justify-center shrink-0">
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M3.5 19V6.5L8.5 13L12 8L15.5 13L20.5 6.5V19"
            stroke="#FFFFFF"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
      {!compact && (
        <span className="font-display text-lg font-bold tracking-tight text-[#0F1F17] whitespace-nowrap">
          MM Mart
        </span>
      )}
    </div>
  );
}
