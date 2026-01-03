import { useState } from 'react';
import { Check, X, ChevronDown, ChevronUp, Camera, Mic, ChevronsUpDown } from 'lucide-react';
import { HomeEvaluation } from '../../types';
import { EVALUATION_CATEGORIES } from '../../data/evaluationCategories';
import PhotoGallery from './PhotoGallery';
import VoiceNotePlayer from './VoiceNotePlayer';

interface EvaluationDetailsSectionProps {
  evaluation: HomeEvaluation | null;
  mediaBySection?: {
    photos: { [sectionId: string]: any[] };
    voiceNotes: { [sectionId: string]: any[] };
  };
}

export default function EvaluationDetailsSection({ evaluation, mediaBySection }: EvaluationDetailsSectionProps) {
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(new Set());

  const toggleCategory = (categoryId: string) => {
    setExpandedCategories((prev) => {
      const next = new Set(prev);
      if (next.has(categoryId)) {
        next.delete(categoryId);
      } else {
        next.add(categoryId);
      }
      return next;
    });
  };

  const toggleAll = () => {
    if (expandedCategories.size === EVALUATION_CATEGORIES.length) {
      setExpandedCategories(new Set());
    } else {
      setExpandedCategories(new Set(EVALUATION_CATEGORIES.map((c) => c.id)));
    }
  };

  const getRatingDisplay = (categoryId: string, itemId: string) => {
    const value = evaluation?.ratings?.[categoryId]?.[itemId];

    if (value === undefined || value === null || value === '') {
      return <span className="text-sm text-gray-400">—</span>;
    }

    if (typeof value === 'boolean') {
      return value ? (
        <Check className="w-4 h-4 text-green-600" />
      ) : (
        <span className="text-xs text-gray-500">No</span>
      );
    }

    if (value === 'good') {
      return (
        <div className="flex items-center gap-1">
          <div className="w-5 h-5 rounded-full bg-green-100 flex items-center justify-center">
            <Check className="w-3 h-3 text-green-600" />
          </div>
        </div>
      );
    }

    if (value === 'fair') {
      return (
        <div className="flex items-center gap-1">
          <div className="w-5 h-5 rounded-full bg-yellow-100 flex items-center justify-center">
            <span className="text-xs font-bold text-yellow-600">!</span>
          </div>
        </div>
      );
    }

    if (value === 'poor') {
      return (
        <div className="flex items-center gap-1">
          <div className="w-5 h-5 rounded-full bg-red-100 flex items-center justify-center">
            <X className="w-3 h-3 text-red-600" />
          </div>
        </div>
      );
    }

    if (typeof value === 'number') {
      return <span className="text-sm text-gray-900">${value.toLocaleString()}</span>;
    }

    if (typeof value === 'string' && value.length > 0) {
      return <span className="text-sm text-gray-900 truncate max-w-[120px]" title={value}>{value}</span>;
    }

    return <span className="text-sm text-gray-400">—</span>;
  };

  const getCategoryStats = (categoryId: string) => {
    const category = EVALUATION_CATEGORIES.find((c) => c.id === categoryId);
    if (!category || !evaluation?.ratings?.[categoryId]) {
      return { rated: 0, total: category?.items.length || 0, percentage: 0 };
    }

    const ratingItems = category.items.filter((item) => item.type === 'rating');
    const ratedCount = ratingItems.filter((item) => {
      const value = evaluation.ratings?.[categoryId]?.[item.id];
      return value !== undefined && value !== null && value !== '';
    }).length;

    const percentage = ratingItems.length > 0 ? Math.round((ratedCount / ratingItems.length) * 100) : 0;

    return { rated: ratedCount, total: ratingItems.length, percentage };
  };

  const getMediaCounts = (categoryId: string) => {
    const photos = mediaBySection?.photos?.[categoryId]?.length || 0;
    const voiceNotes = mediaBySection?.voiceNotes?.[categoryId]?.length || 0;
    return { photos, voiceNotes };
  };

  const getCompletionColor = (percentage: number) => {
    if (percentage >= 80) return 'bg-green-500';
    if (percentage >= 40) return 'bg-yellow-500';
    return 'bg-gray-300';
  };

  // Calculate overall progress
  const overallProgress = () => {
    let totalRated = 0;
    let totalItems = 0;
    EVALUATION_CATEGORIES.forEach((category) => {
      const stats = getCategoryStats(category.id);
      totalRated += stats.rated;
      totalItems += stats.total;
    });
    return totalItems > 0 ? Math.round((totalRated / totalItems) * 100) : 0;
  };

  const allExpanded = expandedCategories.size === EVALUATION_CATEGORIES.length;

  return (
    <div className="bg-white rounded-lg border border-gray-200">
      <div className="px-6 py-4 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Evaluation Details</h2>
            <p className="text-sm text-gray-600 mt-0.5">Categories, notes, and attachments</p>
          </div>
          <button
            onClick={toggleAll}
            className="flex items-center gap-1.5 text-sm text-gray-600 hover:text-gray-900 transition-colors"
          >
            <ChevronsUpDown className="w-4 h-4" />
            {allExpanded ? 'Collapse all' : 'Expand all'}
          </button>
        </div>
        
        {/* Overall Progress Bar */}
        <div className="mt-4">
          <div className="flex items-center justify-between text-xs text-gray-500 mb-1">
            <span>Overall completion</span>
            <span>{overallProgress()}%</span>
          </div>
          <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
            <div 
              className="h-full bg-primary-400 rounded-full transition-all duration-300"
              style={{ width: `${overallProgress()}%` }}
            />
          </div>
        </div>
      </div>

      <div className="divide-y divide-gray-200">
        {EVALUATION_CATEGORIES.map((category) => {
          const isExpanded = expandedCategories.has(category.id);
          const stats = getCategoryStats(category.id);
          const mediaCounts = getMediaCounts(category.id);
          const hasMedia = mediaCounts.photos > 0 || mediaCounts.voiceNotes > 0;
          const hasNotes = !!evaluation?.sectionNotes?.[category.id];
          const categoryPhotos = mediaBySection?.photos?.[category.id] || [];
          const categoryVoiceNotes = mediaBySection?.voiceNotes?.[category.id] || [];

          return (
            <div key={category.id}>
              {/* Category Header - Clickable */}
              <button
                onClick={() => toggleCategory(category.id)}
                className="w-full px-6 py-4 flex items-center justify-between hover:bg-gray-50 transition-colors text-left"
              >
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <h3 className="text-base font-semibold text-gray-900">{category.title}</h3>
                  
                  {/* Mini progress bar */}
                  <div className="hidden sm:flex items-center gap-2 flex-shrink-0">
                    <div className="w-16 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                      <div 
                        className={`h-full rounded-full transition-all ${getCompletionColor(stats.percentage)}`}
                        style={{ width: `${stats.percentage}%` }}
                      />
                    </div>
                    <span className="text-xs text-gray-500 w-8">{stats.percentage}%</span>
                  </div>

                  {/* Media indicators */}
                  {hasMedia && (
                    <div className="flex items-center gap-2 flex-shrink-0">
                      {mediaCounts.photos > 0 && (
                        <span className="flex items-center gap-1 text-xs text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full">
                          <Camera className="w-3 h-3" />
                          {mediaCounts.photos}
                        </span>
                      )}
                      {mediaCounts.voiceNotes > 0 && (
                        <span className="flex items-center gap-1 text-xs text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full">
                          <Mic className="w-3 h-3" />
                          {mediaCounts.voiceNotes}
                        </span>
                      )}
                    </div>
                  )}
                </div>
                
                <div className="flex items-center gap-3 flex-shrink-0">
                  <span className="text-xs text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full sm:hidden">
                    {stats.rated}/{stats.total}
                  </span>
                  {isExpanded ? (
                    <ChevronUp className="w-5 h-5 text-gray-400" />
                  ) : (
                    <ChevronDown className="w-5 h-5 text-gray-400" />
                  )}
                </div>
              </button>

              {/* Expanded Content */}
              {isExpanded && (
                <div className="px-6 pb-5">
                  {/* Item ratings */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-2">
                    {category.items.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between py-2 border-b border-gray-50"
                      >
                        <span className="text-sm text-gray-700">{item.label}</span>
                        <div className="flex items-center">
                          {getRatingDisplay(category.id, item.id)}
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Photos */}
                  {categoryPhotos.length > 0 && (
                    <PhotoGallery 
                      photos={categoryPhotos} 
                      categoryTitle={category.title} 
                    />
                  )}

                  {/* Voice Notes */}
                  {categoryVoiceNotes.length > 0 && (
                    <VoiceNotePlayer voiceNotes={categoryVoiceNotes} />
                  )}

                  {/* Section Notes */}
                  {hasNotes && (
                    <div className="mt-4 p-3 bg-gray-50 rounded-lg border border-gray-100">
                      <p className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-1">Section Notes</p>
                      <p className="text-sm text-gray-700">
                        {evaluation?.sectionNotes?.[category.id]}
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
