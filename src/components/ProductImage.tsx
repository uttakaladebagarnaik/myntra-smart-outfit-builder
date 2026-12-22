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
          'flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#FFF1F4] via-[#F5F5F6] to-[#FFE4EA] p-4 text-center',
          className
        )}
      >
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FF3F6C] text-xl font-extrabold text-white shadow-sm">
          M
        </div>
        <p className="mt-2 line-clamp-2 text-xs font-semibold text-[#535766]">{alt}</p>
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
