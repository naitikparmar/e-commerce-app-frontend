import { useEffect, useState } from "react";

interface ProductImageProps {
  src: string;
  alt: string;
}

export function ProductImage({ src, alt }: ProductImageProps) {
  const [broken, setBroken] = useState(false);
  const trimmed = (src ?? "").trim();

  useEffect(() => {
    setBroken(false);
  }, [trimmed]);

  const showPlaceholder = !trimmed || broken;

  if (showPlaceholder) {
    return (
      <div className="product-image-placeholder" role="img" aria-label={alt || "Product image"}>
        <span className="product-image-placeholder-icon" aria-hidden="true">
          📷
        </span>
        <span className="product-image-placeholder-text">No image</span>
      </div>
    );
  }

  return (
    <img
      src={trimmed}
      alt={alt}
      className="product-image"
      loading="lazy"
      decoding="async"
      onError={() => setBroken(true)}
    />
  );
}
