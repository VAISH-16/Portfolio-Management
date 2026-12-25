import { useEffect, useState } from 'react';
import { Monogram } from './Monogram';

interface EditorialImageProps {
  src: string;
  alt: string;
  aspectClass?: string;
  imgClassName?: string;
  fallbackLabel: string;
  loading?: 'eager' | 'lazy';
}

export function EditorialImage({
  src,
  alt,
  aspectClass = 'aspect-[3/4]',
  imgClassName = 'object-cover object-top',
  fallbackLabel,
  loading = 'eager',
}: EditorialImageProps) {
  const [errored, setErrored] = useState(false);

  useEffect(() => {
    setErrored(false);
  }, [src]);

  return (
    <div className={`relative overflow-hidden bg-[#291923] ${aspectClass}`}>
      {!errored ? (
        <img
          src={src}
          alt={alt}
          loading={loading}
          referrerPolicy="no-referrer"
          onError={() => setErrored(true)}
          className={`w-full h-full ${imgClassName} transition-transform duration-700 ease-out`}
        />
      ) : (
        <div className="w-full h-full flex flex-col items-center justify-center gap-4 surface-plum-gradient p-8 text-center">
          <Monogram className="w-12 h-12" tone="light" />
          <span className="font-serif text-lg tracking-wide text-[#F7F1E9]/90">
            {fallbackLabel}
          </span>
        </div>
      )}
    </div>
  );
}
