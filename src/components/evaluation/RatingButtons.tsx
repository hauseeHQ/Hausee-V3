import { Check } from 'lucide-react';
import { RatingValue } from '../../types';

interface RatingButtonsProps {
  value: RatingValue | null;
  onChange: (value: RatingValue) => void;
  disabled?: boolean;
}

export default function RatingButtons({ value, onChange, disabled }: RatingButtonsProps) {
  return (
    <div className="flex gap-2">
      <button
        type="button"
        onClick={() => onChange('good')}
        disabled={disabled}
        className={`flex-1 px-3 py-3 md:px-4 rounded-lg font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed min-h-[48px] ${
          value === 'good'
            ? 'bg-green-500 text-white shadow-md'
            : 'bg-gray-100 text-gray-700 hover:bg-gray-200 active:bg-gray-300'
        }`}
      >
        <div className="flex items-center justify-center gap-1">
          {value === 'good' && <Check className="w-4 h-4" />}
          <span className="text-sm md:text-base">Good</span>
          <span className="text-xs opacity-75 hidden sm:inline">(5pts)</span>
        </div>
      </button>

      <button
        type="button"
        onClick={() => onChange('fair')}
        disabled={disabled}
        className={`flex-1 px-3 py-3 md:px-4 rounded-lg font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed min-h-[48px] ${
          value === 'fair'
            ? 'bg-yellow-500 text-white shadow-md'
            : 'bg-gray-100 text-gray-700 hover:bg-gray-200 active:bg-gray-300'
        }`}
      >
        <div className="flex items-center justify-center gap-1">
          {value === 'fair' && <Check className="w-4 h-4" />}
          <span className="text-sm md:text-base">Fair</span>
          <span className="text-xs opacity-75 hidden sm:inline">(3pts)</span>
        </div>
      </button>

      <button
        type="button"
        onClick={() => onChange('poor')}
        disabled={disabled}
        className={`flex-1 px-3 py-3 md:px-4 rounded-lg font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed min-h-[48px] ${
          value === 'poor'
            ? 'bg-red-500 text-white shadow-md'
            : 'bg-gray-100 text-gray-700 hover:bg-gray-200 active:bg-gray-300'
        }`}
      >
        <div className="flex items-center justify-center gap-1">
          {value === 'poor' && <Check className="w-4 h-4" />}
          <span className="text-sm md:text-base">Poor</span>
          <span className="text-xs opacity-75 hidden sm:inline">(1pt)</span>
        </div>
      </button>
    </div>
  );
}
