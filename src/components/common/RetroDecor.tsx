/** Tiny pixel-ish SVG doodles for 90s chrome accents. */

export function PixelStar({ className = "size-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 16 16" aria-hidden fill="currentColor">
      <path d="M7 0h2v2H7V0zm0 14h2v2H7v-2zM0 7h2v2H0V7zm14 0h2v2h-2V7zM3 3h2v2H3V3zm8 0h2v2h-2V3zM3 11h2v2H3v-2zm8 0h2v2h-2v-2zM6 6h4v4H6V6z" />
    </svg>
  );
}

export function PixelHeart({ className = "size-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 16 16" aria-hidden fill="currentColor">
      <path d="M3 2h3v1h1v1h2V3h1V2h3v1h1v3h-1v1h-1v1h-1v1H9v1H8v1H7v-1H6v-1H5v-1H4V8H3V7H2V6H1V3h1V2h1zm1 1v2h1V4H4zm7 0h1v1h-1V3z" />
    </svg>
  );
}

export function PixelFolder({ className = "size-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 16 16" aria-hidden fill="currentColor">
      <path d="M1 3h5l1 1h8v9H1V3zm1 2v7h12V5H2z" />
    </svg>
  );
}

export function PixelHourglass({ className = "size-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 16 16" aria-hidden fill="currentColor">
      <path d="M3 1h10v2H9v1H8v1H7v1H6v2h1v1h1v1h1v1h4v2H3v-2h4v-1h1v-1h1V8h1V6H9V5H8V4H7V3H3V1zm1 1v0h8v0H4z" />
      <path d="M5 2h6v1H5V2zm0 11h6v1H5v-1z" opacity=".5" />
    </svg>
  );
}

export function PixelCursor({ className = "size-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 16 16" aria-hidden fill="currentColor">
      <path d="M3 1h2v1h1v1h1v1h1v1h1v1h1v1h1v1h1v2h-2v-1H9v-1H8v-1H7v3h1v1h1v1H7v-1H6v-1H5v-1H4v-1H3V1zm1 2v7h1v1h1v-3h1v-1h1V6H7V5H6V4H5V3H4z" />
    </svg>
  );
}
