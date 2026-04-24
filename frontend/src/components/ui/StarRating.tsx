'use client';

import { HiStar } from 'react-icons/hi';

interface StarRatingProps {
  rating: number;
  maxRating?: number;
  size?: 'sm' | 'md' | 'lg';
  interactive?: boolean;
  onChange?: (rating: number) => void;
}

export default function StarRating({ rating, maxRating = 5, size = 'md', interactive = false, onChange }: StarRatingProps) {
  const sizeClasses = { sm: 'h-3 w-3', md: 'h-5 w-5', lg: 'h-7 w-7' };

  return (
    <div className="flex items-center gap-0.5">
      {Array.from({ length: maxRating }, (_, i) => (
        <button
          key={i}
          type="button"
          disabled={!interactive}
          onClick={() => interactive && onChange?.(i + 1)}
          className={interactive ? 'cursor-pointer' : 'cursor-default'}
        >
          <HiStar
            className={`${sizeClasses[size]} ${
              i < Math.round(rating) ? 'text-warning' : 'text-muted-foreground/30'
            } transition-colors`}
          />
        </button>
      ))}
    </div>
  );
}
