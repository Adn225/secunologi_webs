import React, { useState } from 'react';
import { ImageOff } from 'lucide-react';
import { productImageUrl } from '../utils/productImage';

type Props = Pick<React.ImgHTMLAttributes<HTMLImageElement>, 'loading' | 'decoding' | 'className'> & {
  src?: string | null;
  alt: string;
};

function Photo({ src, alt, className, ...props }: Props) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <span
        role="img"
        aria-label={`Photo indisponible pour ${alt}`}
        className={`${className} flex items-center justify-center text-gray-400`}
      >
        <ImageOff aria-hidden="true" size={28} strokeWidth={1.5} />
      </span>
    );
  }

  return (
    <img loading="lazy" {...props} className={className} src={src} alt={alt} onError={() => setFailed(true)} />
  );
}

export default function ProductImage({ src, ...props }: Props) {
  const url = productImageUrl(src, props.alt);
  return <Photo key={url} src={url} {...props} />;
}
