import { Star } from 'lucide-react';

interface RatingProgressRingProps {
  rating: number;
  completionPercentage: number;
  size?: 'sm' | 'md' | 'lg';
}

export default function RatingProgressRing({ 
  rating, 
  completionPercentage, 
  size = 'md' 
}: RatingProgressRingProps) {
  const dimensions = {
    sm: { ring: 80, stroke: 6, fontSize: 'text-lg' },
    md: { ring: 120, stroke: 8, fontSize: 'text-3xl' },
    lg: { ring: 160, stroke: 10, fontSize: 'text-4xl' },
  };

  const { ring, stroke, fontSize } = dimensions[size];
  const radius = (ring - stroke) / 2;
  const circumference = radius * 2 * Math.PI;
  const progress = (completionPercentage / 100) * circumference;
  const offset = circumference - progress;

  const getRatingColor = () => {
    if (rating >= 4) return 'text-green-500';
    if (rating >= 3) return 'text-yellow-500';
    if (rating > 0) return 'text-red-500';
    return 'text-gray-400';
  };

  const getStrokeColor = () => {
    if (rating >= 4) return 'stroke-green-500';
    if (rating >= 3) return 'stroke-yellow-500';
    if (rating > 0) return 'stroke-red-500';
    return 'stroke-primary-400';
  };

  return (
    <div className="relative inline-flex items-center justify-center">
      <svg
        width={ring}
        height={ring}
        className="transform -rotate-90"
      >
        {/* Background circle */}
        <circle
          cx={ring / 2}
          cy={ring / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={stroke}
          className="text-gray-200"
        />
        {/* Progress circle */}
        <circle
          cx={ring / 2}
          cy={ring / 2}
          r={radius}
          fill="none"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className={`${getStrokeColor()} transition-all duration-500 ease-out`}
        />
      </svg>
      
      {/* Center content */}
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        {rating > 0 ? (
          <>
            <span className={`${fontSize} font-bold ${getRatingColor()}`}>
              {rating.toFixed(1)}
            </span>
            <div className="flex items-center gap-0.5 mt-0.5">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star
                  key={star}
                  className={`w-3 h-3 ${
                    star <= Math.round(rating)
                      ? 'fill-yellow-400 text-yellow-400'
                      : 'text-gray-300'
                  }`}
                />
              ))}
            </div>
          </>
        ) : (
          <span className="text-sm text-gray-400 font-medium">Not rated</span>
        )}
      </div>
    </div>
  );
}
