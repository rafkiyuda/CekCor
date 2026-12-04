type Props = { className?: string; tone?: "dark" | "light"; showText?: boolean };

export function LogoMark({ className = "size-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <rect width="32" height="32" rx="8" fill="#0e1a2b" />
      <path d="M11 6.5v19M21 6.5v19" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" />
      <path
        d="M7.5 10.5h17M7.5 16h17M7.5 21.5h17"
        stroke="#f26b1d"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <path d="M24.5 10.5 21.6 13.4" stroke="#f26b1d" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}

export function Logo({ className = "", tone = "dark", showText = true }: Props) {
  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <LogoMark />
      {showText && (
        <span
          className={`text-[1.15rem] font-extrabold tracking-tight ${tone === "dark" ? "text-ink" : "text-white"}`}
        >
          Cek<span className="text-brand">Cor</span>
        </span>
      )}
    </span>
  );
}
