"use client";

import { useState } from "react";

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=1200&auto=format&fit=crop";

const looksLikeDirectImage = (value: string) =>
  /^https?:\/\/.+\.(png|jpg|jpeg|webp|gif|avif)(\?.*)?$/i.test(value);

export function SafeListingImage({
  src,
  alt,
  className,
}: {
  src: string;
  alt: string;
  className?: string;
}) {
  const initialSrc = looksLikeDirectImage(src) ? src : FALLBACK_IMAGE;
  const [currentSrc, setCurrentSrc] = useState(initialSrc);

  return (
    <img
      src={currentSrc}
      alt={alt}
      className={className}
      onError={() => setCurrentSrc(FALLBACK_IMAGE)}
    />
  );
}
