import React, { useEffect, useState, memo } from 'react';

interface AnimatedStarsProps {
  rating: number;
  size?: 'sm' | 'md' | 'lg';
}

const AnimatedStars: React.FC<AnimatedStarsProps> = memo(({ rating, size = 'md' }) => {
  const [animatedRating, setAnimatedRating] = useState(0);

  useEffect(() => {
    // Animate the stars filling up
    let start: number | null = null;
    let animationFrame: number;
    const duration = 500; // milliseconds

    const animate = (timestamp: number) => {
      if (!start) start = timestamp;
      const progress = (timestamp - start) / duration;
      const current = Math.min(rating, progress * rating);
      setAnimatedRating(current);

      if (progress < 1) {
        animationFrame = requestAnimationFrame(animate);
      }
    };

    // Reset animation when rating changes
    setAnimatedRating(0);
    animationFrame = requestAnimationFrame(animate);

    return () => {
      if (animationFrame) {
        cancelAnimationFrame(animationFrame);
      }
    };
  }, [rating]);

  const starSize = {
    sm: 'w-4 h-4',
    md: 'w-5 h-5',
    lg: 'w-6 h-6',
  }[size];

  return (
    <div className="flex items-center space-x-1">
      {[...Array(5)].map((_, i) => {
        const starPercentage = Math.min(Math.max(0, animatedRating - i), 1) * 100;
        return (
          <div key={i} className="relative">
            <svg
              className={`${starSize} text-gray-300`}
              fill="currentColor"
              viewBox="0 0 20 20"
              aria-hidden="true"
            >
              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
            </svg>
            <div
              className="absolute top-0 left-0 overflow-hidden"
              style={{
                width: `${starPercentage}%`,
              }}
            >
              <svg
                className={`${starSize} text-yellow-400`}
                fill="currentColor"
                viewBox="0 0 20 20"
                aria-hidden="true"
              >
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
              </svg>
            </div>
          </div>
        );
      })}
    </div>
  );
});

export default AnimatedStars;