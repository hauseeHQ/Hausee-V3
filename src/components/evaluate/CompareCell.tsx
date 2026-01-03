import { Check, X, Minus, MessageSquare } from 'lucide-react';

interface CompareCellProps {
  value: string | number | boolean | null | undefined;
  type: 'rating' | 'radio' | 'checkbox' | 'checkbox_with_text' | 'currency' | 'textarea' | 'dropdown';
  note?: string;
}

export function CompareCell({ value, type, note }: CompareCellProps) {
  const NoteIndicator = () => (
    note ? (
      <div className="inline-flex items-center justify-center w-5 h-5 bg-blue-50 rounded-full ml-1.5" title={note}>
        <MessageSquare className="w-3 h-3 text-blue-500" />
      </div>
    ) : null
  );

  if (type === 'rating') {
    if (value === 'good') {
      return (
        <div className="flex items-center justify-center gap-1">
          <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center">
            <Check className="w-4 h-4 text-green-600" />
          </div>
          <NoteIndicator />
        </div>
      );
    }
    if (value === 'fair') {
      return (
        <div className="flex items-center justify-center gap-1">
          <div className="w-8 h-8 rounded-full bg-amber-100 flex items-center justify-center">
            <span className="text-lg font-medium text-amber-600">~</span>
          </div>
          <NoteIndicator />
        </div>
      );
    }
    if (value === 'poor') {
      return (
        <div className="flex items-center justify-center gap-1">
          <div className="w-8 h-8 rounded-full bg-red-100 flex items-center justify-center">
            <X className="w-4 h-4 text-red-600" />
          </div>
          <NoteIndicator />
        </div>
      );
    }
  }

  if (type === 'checkbox' || type === 'checkbox_with_text') {
    if (value === true || (typeof value === 'string' && value !== '')) {
      return (
        <div className="flex flex-col items-center gap-1">
          <div className="w-7 h-7 rounded-full bg-green-100 flex items-center justify-center">
            <Check className="w-4 h-4 text-green-600" />
          </div>
          {typeof value === 'string' && value !== '' && (
            <span className="text-xs text-gray-600 truncate max-w-[140px] text-center" title={value}>
              {value}
            </span>
          )}
        </div>
      );
    }
    if (value === false) {
      return (
        <div className="flex items-center justify-center">
          <div className="w-7 h-7 rounded-full bg-gray-100 flex items-center justify-center">
            <X className="w-4 h-4 text-gray-400" />
          </div>
        </div>
      );
    }
  }

  if (type === 'radio') {
    if (typeof value === 'string' && value !== '') {
      return (
        <div className="flex items-center justify-center gap-1">
          <span className="text-sm font-medium text-gray-700 bg-gray-100 px-3 py-1 rounded-full">
            {value}
          </span>
          <NoteIndicator />
        </div>
      );
    }
  }

  if (type === 'currency') {
    if (typeof value === 'number' && value > 0) {
      return (
        <div className="flex items-center justify-center">
          <span className="text-sm font-semibold text-gray-800 font-mono bg-green-50 px-3 py-1 rounded-lg">
            ${value.toLocaleString()}
          </span>
        </div>
      );
    }
  }

  if (type === 'textarea') {
    if (typeof value === 'string' && value.trim() !== '') {
      return (
        <div className="flex items-center justify-center px-2">
          <button
            className="flex items-center gap-1.5 text-xs text-primary-600 hover:text-primary-700 font-medium bg-primary-50 px-3 py-1.5 rounded-full transition-colors"
            title={value}
          >
            <MessageSquare className="w-3 h-3" />
            View note
          </button>
        </div>
      );
    }
  }

  if (type === 'dropdown') {
    if (typeof value === 'string' && value !== '') {
      return (
        <div className="flex items-center justify-center">
          <span className="text-sm text-gray-700 bg-gray-50 px-3 py-1 rounded-lg border border-gray-200">
            {value}
          </span>
        </div>
      );
    }
  }

  // Empty state
  return (
    <div className="flex items-center justify-center">
      <div className="w-7 h-7 rounded-full bg-gray-50 flex items-center justify-center">
        <Minus className="w-4 h-4 text-gray-300" />
      </div>
    </div>
  );
}
