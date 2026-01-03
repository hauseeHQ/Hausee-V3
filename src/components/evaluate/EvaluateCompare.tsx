import { ArrowLeft, ChevronLeft, ChevronRight, Loader2, Home, BarChart3 } from 'lucide-react';
import { useState } from 'react';
import { useCompare } from '../../hooks/useCompare';
import { CompareTable } from './CompareTable';
import { Home as HomeType } from '../../types';

interface EvaluateCompareProps {
  selectedHomeIds: string[];
  onBack: () => void;
  allHomes: HomeType[];
  onToggleCompare: (homeId: string) => Promise<{ success: boolean; error?: string }>;
}

export function EvaluateCompare({ selectedHomeIds, onBack, allHomes, onToggleCompare }: EvaluateCompareProps) {
  const { compareData, loading, error } = useCompare(selectedHomeIds);
  const [currentPage, setCurrentPage] = useState(0);

  const homesPerPage = 3;
  const totalPages = Math.ceil(compareData.length / homesPerPage);
  const displayedHomes = compareData.slice(
    currentPage * homesPerPage,
    (currentPage + 1) * homesPerPage
  );

  const handlePrevious = () => {
    if (currentPage > 0) {
      setCurrentPage(currentPage - 1);
    }
  };

  const handleNext = () => {
    if (currentPage < totalPages - 1) {
      setCurrentPage(currentPage + 1);
    }
  };

  // Empty state component
  const EmptyState = ({ title, description }: { title: string; description: string }) => (
    <div className="flex flex-col items-center justify-center py-20 px-4">
      <div className="w-20 h-20 rounded-full bg-primary-50 flex items-center justify-center mb-6">
        <Home className="w-10 h-10 text-primary-400" />
      </div>
      <div className="text-center max-w-md">
        <h3 className="text-xl font-semibold text-gray-900 mb-3">
          {title}
        </h3>
        <p className="text-gray-500 mb-8 leading-relaxed">
          {description}
        </p>
        <button
          onClick={onBack}
          className="inline-flex items-center gap-2 px-6 py-3 bg-primary-500 text-white rounded-xl hover:bg-primary-600 transition-colors font-medium shadow-sm"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Browse
        </button>
      </div>
    </div>
  );

  if (selectedHomeIds.length === 0) {
    return (
      <EmptyState
        title="No Homes Selected"
        description="Select 2-3 homes from the Browse view to compare them side-by-side and find your perfect match."
      />
    );
  }

  if (selectedHomeIds.length === 1) {
    return (
      <EmptyState
        title="Add One More Home"
        description="You need at least 2 homes to compare. Head back to Browse and select another property."
      />
    );
  }

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <Loader2 className="w-10 h-10 animate-spin text-primary-400 mb-4" />
        <p className="text-gray-500">Loading comparison data...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center py-20 px-4">
        <div className="w-20 h-20 rounded-full bg-red-50 flex items-center justify-center mb-6">
          <BarChart3 className="w-10 h-10 text-red-400" />
        </div>
        <div className="text-center max-w-md">
          <h3 className="text-xl font-semibold text-gray-900 mb-3">
            Error Loading Comparison
          </h3>
          <p className="text-red-600 mb-8">{error}</p>
          <button
            onClick={onBack}
            className="inline-flex items-center gap-2 px-6 py-3 bg-primary-500 text-white rounded-xl hover:bg-primary-600 transition-colors font-medium shadow-sm"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Browse
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-gray-50/50">
      {/* Enhanced Sticky Header */}
      <div className="sticky top-0 z-30 bg-white border-b border-gray-200 shadow-sm">
        <div className="px-4 sm:px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3 sm:gap-4">
              <button
                onClick={onBack}
                className="flex items-center justify-center w-10 h-10 rounded-lg hover:bg-gray-100 transition-colors"
                aria-label="Back to Browse"
              >
                <ArrowLeft className="w-5 h-5 text-gray-600" />
              </button>
              
              {/* Breadcrumb Navigation */}
              <div className="hidden sm:flex items-center gap-2 text-sm">
                <span className="text-gray-400">Evaluate</span>
                <ChevronRight className="w-4 h-4 text-gray-300" />
                <span className="font-medium text-gray-900">Compare</span>
              </div>
              
              {/* Home Count Badges */}
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1.5 px-3 py-1.5 bg-primary-50 rounded-full">
                  <Home className="w-4 h-4 text-primary-500" />
                  <span className="text-sm font-semibold text-primary-700">
                    {compareData.length} {compareData.length === 1 ? 'Home' : 'Homes'}
                  </span>
                </div>
              </div>
            </div>

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="flex items-center gap-1 bg-gray-100 rounded-lg p-1">
                <button
                  onClick={handlePrevious}
                  disabled={currentPage === 0}
                  className="p-2 rounded-md hover:bg-white disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                  aria-label="Previous page"
                >
                  <ChevronLeft className="w-4 h-4 text-gray-600" />
                </button>
                <span className="px-3 text-sm font-medium text-gray-700">
                  {currentPage + 1} / {totalPages}
                </span>
                <button
                  onClick={handleNext}
                  disabled={currentPage === totalPages - 1}
                  className="p-2 rounded-md hover:bg-white disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                  aria-label="Next page"
                >
                  <ChevronRight className="w-4 h-4 text-gray-600" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Table Content */}
      <div className="flex-1 overflow-auto">
        <CompareTable
          compareData={displayedHomes}
          onBack={onBack}
          availableHomes={allHomes.filter(h => !selectedHomeIds.includes(h.id)) as any}
          onAddHome={onToggleCompare}
          onRemoveHome={onToggleCompare}
        />
      </div>

      {/* Streamlined Footer */}
      <div className="sticky bottom-0 z-20 bg-white border-t border-gray-200 px-4 sm:px-6 py-3">
        <p className="text-sm text-gray-500">
          Comparing <span className="font-medium text-gray-700">{displayedHomes.length}</span> of{' '}
          <span className="font-medium text-gray-700">{compareData.length}</span> selected homes
        </p>
      </div>
    </div>
  );
}
