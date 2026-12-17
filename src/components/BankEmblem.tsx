interface BankEmblemProps {
  bankId: string;
  size?: 'sm' | 'md' | 'lg';
}

const SIZE_CLASSES = {
  sm: 'h-7 w-7',
  md: 'h-10 w-10',
  lg: 'h-11 w-11',
};

/**
 * Crisp inline SVG emblems representing Indian banking institutions & UPI network
 * with zero external image dependencies.
 */
export function BankEmblem({bankId, size = 'md'}: BankEmblemProps) {
  const box = SIZE_CLASSES[size];
  const key = bankId.toLowerCase();

  if (key === 'sbi') {
    return (
      <svg viewBox="0 0 40 40" className={`${box} shrink-0`} aria-hidden="true">
        <defs>
          <linearGradient id="sv-sbi-g" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#1D63D8" />
            <stop offset="100%" stopColor="#0D3B8E" />
          </linearGradient>
        </defs>
        <rect width="40" height="40" rx="12" fill="url(#sv-sbi-g)" />
        <circle cx="20" cy="18.5" r="9.5" fill="#FFFFFF" />
        <circle cx="20" cy="18.5" r="3.4" fill="#134DB3" />
        <rect x="18.5" y="21.5" width="3" height="7" rx="1" fill="#134DB3" />
      </svg>
    );
  }

  if (key === 'hdfc') {
    return (
      <svg viewBox="0 0 40 40" className={`${box} shrink-0`} aria-hidden="true">
        <rect width="40" height="40" rx="12" fill="#0A2D6E" />
        <rect x="9" y="9" width="22" height="22" rx="2.5" fill="#DC2626" />
        <rect x="14" y="14" width="12" height="12" rx="1" fill="#FFFFFF" />
        <rect x="17.5" y="17.5" width="5" height="5" fill="#0A2D6E" />
        <rect x="18.8" y="8" width="2.4" height="6" fill="#0A2D6E" />
        <rect x="18.8" y="26" width="2.4" height="6" fill="#0A2D6E" />
        <rect x="8" y="18.8" width="6" height="2.4" fill="#0A2D6E" />
        <rect x="26" y="18.8" width="6" height="2.4" fill="#0A2D6E" />
      </svg>
    );
  }

  if (key === 'icici') {
    return (
      <svg viewBox="0 0 40 40" className={`${box} shrink-0`} aria-hidden="true">
        <defs>
          <linearGradient id="sv-icici-g" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#EA580C" />
            <stop offset="100%" stopColor="#9A3412" />
          </linearGradient>
        </defs>
        <rect width="40" height="40" rx="12" fill="url(#sv-icici-g)" />
        <circle cx="20" cy="13.5" r="3" fill="#FEF3C7" />
        <path d="M13 27c0-4.2 3.1-7.5 7-7.5s7 3.3 7 7.5" stroke="#FFFFFF" strokeWidth="3.2" strokeLinecap="round" fill="none" />
        <path d="M17 28.5c0-1.9 1.3-3.5 3-3.5s3 1.6 3 3.5" stroke="#FDE68A" strokeWidth="2.4" strokeLinecap="round" fill="none" />
      </svg>
    );
  }

  if (key === 'axis') {
    return (
      <svg viewBox="0 0 40 40" className={`${box} shrink-0`} aria-hidden="true">
        <rect width="40" height="40" rx="12" fill="#881337" />
        <path d="M20 9L30 29H24.6L20 19.2L15.4 29H10L20 9Z" fill="#FFFFFF" />
        <path d="M16.5 23.5H23.5L22 26.8H18L16.5 23.5Z" fill="#FDA4AF" />
      </svg>
    );
  }

  if (key === 'kotak') {
    return (
      <svg viewBox="0 0 40 40" className={`${box} shrink-0`} aria-hidden="true">
        <rect width="40" height="40" rx="12" fill="#B91C1C" />
        <circle cx="15.5" cy="20" r="6.5" fill="none" stroke="#FFFFFF" strokeWidth="2.8" />
        <circle cx="24.5" cy="20" r="6.5" fill="none" stroke="#93C5FD" strokeWidth="2.8" />
      </svg>
    );
  }

  if (key === 'pnb') {
    return (
      <svg viewBox="0 0 40 40" className={`${box} shrink-0`} aria-hidden="true">
        <rect width="40" height="40" rx="12" fill="#7F1D1D" />
        <rect x="10" y="10" width="20" height="20" rx="4" fill="#F59E0B" />
        <path d="M15 25V15h5.2c2.2 0 3.6 1.2 3.6 3.2s-1.4 3.2-3.6 3.2H18v3.6h-3zm3-6h2c.8 0 1.2-.4 1.2-.9s-.4-.9-1.2-.9h-2v1.8z" fill="#7F1D1D" />
      </svg>
    );
  }

  if (key === 'bob') {
    return (
      <svg viewBox="0 0 40 40" className={`${box} shrink-0`} aria-hidden="true">
        <rect width="40" height="40" rx="12" fill="#EA580C" />
        <path d="M11 16c3-3 6-3 9 0s6 3 9 0" stroke="#FFFFFF" strokeWidth="3.2" strokeLinecap="round" fill="none" />
        <path d="M11 23.5c3-3 6-3 9 0s6 3 9 0" stroke="#FFEDD5" strokeWidth="3.2" strokeLinecap="round" fill="none" />
      </svg>
    );
  }

  if (key === 'canara') {
    return (
      <svg viewBox="0 0 40 40" className={`${box} shrink-0`} aria-hidden="true">
        <rect width="40" height="40" rx="12" fill="#0284C7" />
        <polygon points="20,9 30,27 10,27" fill="#FACC15" />
        <polygon points="20,15 25.5,25 14.5,25" fill="#0284C7" />
      </svg>
    );
  }

  // 'suraksha' / 'upi_apps' — Suraksha Voice of UPI shield + dual chevron
  return (
    <svg viewBox="0 0 40 40" className={`${box} shrink-0`} aria-hidden="true">
      <defs>
        <linearGradient id="sv-upi-g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#0F766E" />
          <stop offset="100%" stopColor="#065F46" />
        </linearGradient>
      </defs>
      <rect width="40" height="40" rx="12" fill="url(#sv-upi-g)" />
      <path d="M13.5 12.5L21 20l-7.5 7.5" stroke="#FB923C" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d="M20.5 12.5L28 20l-7.5 7.5" stroke="#34D399" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </svg>
  );
}
