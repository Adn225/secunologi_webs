import React, { useEffect, useState } from 'react';
import { ImageOff } from 'lucide-react';
import { productImageUrl } from '../utils/productImage';

type Props = Pick<React.ImgHTMLAttributes<HTMLImageElement>, 'loading' | 'decoding' | 'className'> & {
  src?: string | null;
  alt: string;
};

const retryDelays = [2500, 8000];

function Photo({ src, alt, className, loading = 'lazy', ...props }: Props) {
  const [attempt, setAttempt] = useState(0);
  const [failed, setFailed] = useState(false);

  // A fast scroll can briefly exceed the media server's request rate.
  // Remount only the failed photo, staggering retries and stopping after two.
  useEffect(() => {
    if (!failed || attempt >= retryDelays.length) return;
    const timer = window.setTimeout(() => {
      setAttempt(previous => previous + 1);
      setFailed(false);
    }, retryDelays[attempt] + Math.random() * 1800);
    return () => window.clearTimeout(timer);
  }, [failed, attempt]);

  if (!src || failed) {
    return (
      <span
        role="img"
        aria-label={`Photo indisponible pour ${alt}`}
        className={`${className} flex flex-col items-center justify-center gap-2 overflow-hidden rounded-lg bg-slate-50 text-center text-slate-500`}
      >
        <ImageOff aria-hidden="true" size={24} strokeWidth={1.5} />
        {!className?.match(/\bh-(?:12|16|20)\b/) && <span className="text-xs">Photo à venir</span>}
      </span>
    );
  }

  return (
    <img
      {...props}
      loading={attempt ? 'eager' : loading}
      className={className}
      src={src}
      alt={alt}
      onError={() => setFailed(true)}
    />
  );
}

export default function ProductImage({ src, ...props }: Props) {
  const url = productImageUrl(src, props.alt);
  return <Photo key={url} src={url} {...props} />;
}
