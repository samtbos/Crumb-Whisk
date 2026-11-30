import { useState } from 'react';
import { CakeSlice } from 'lucide-react';

interface RecipeImageProps {
  src?: string;
  alt: string;
  title: string;
  aspectClass?: string;
  className?: string;
  priority?: boolean;
}

export function RecipeImage({
  src,
  alt,
  title,
  aspectClass = 'aspect-[4/3]',
  className = '',
  priority = false,
}: RecipeImageProps) {
  const [hasError, setHasError] = useState(false);

  if (!src || hasError) {
    return (
      <div
        className={`relative w-full ${aspectClass} bg-[#F7F5F2] border border-stone-200 flex flex-col items-center justify-center p-6 text-center overflow-hidden ${className}`}
        role="img"
        aria-label={alt}
      >
        <div
          className="absolute inset-0 opacity-40"
          style={{
            backgroundImage:
              'radial-gradient(circle at 20% 20%, #e7e3dc 0%, transparent 55%), radial-gradient(circle at 80% 80%, #d6cfc7 0%, transparent 55%)',
          }}
          aria-hidden="true"
        />
        <CakeSlice className="relative w-7 h-7 text-stone-400 mb-3" strokeWidth={1.5} />
        <p className="relative font-serif text-base text-stone-800 max-w-xs leading-snug">
          {title}
        </p>
        <span className="relative mt-1.5 text-xs text-stone-500">
          Crumb &amp; Whisk Test Bakery
        </span>
      </div>
    );
  }

  return (
    <div className={`relative w-full ${aspectClass} bg-stone-100 overflow-hidden ${className}`}>
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        loading={priority ? 'eager' : 'lazy'}
        onError={() => setHasError(true)}
        className="w-full h-full object-cover transition-transform duration-300 ease-out"
      />
    </div>
  );
}
