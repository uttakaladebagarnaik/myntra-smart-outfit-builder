import { useState } from 'react';
import { cn } from '../utils/format';

interface ProductImageProps {
  src: string;
  alt: string;
  className?: string;
}

export function ProductImage({ src, alt, className }: ProductImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={cn(
          'flex h-full w-full flex-col items-center justify-center bg-[#F3F1ED] p-4 text-center',
          className
        )}
      >
        <span className="font-editorial text-xl tracking-[0.06em] text-[#141414]">SM</span>
        <p className="mt-1.5 line-clamp-2 text-[11px] font-medium text-[#6B6B6B]">{alt}</p>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(true)}
      className={cn('h-full w-full object-cover', className)}
    />
  );
}
