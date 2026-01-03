import { Check, X, Camera, Mic, FileText } from 'lucide-react';
import { HomeEvaluation } from '../../types';
import { EVALUATION_CATEGORIES } from '../../data/evaluationCategories';

interface SummaryInsightsCardProps {
  evaluation: HomeEvaluation | null;
  mediaBySection: {
    photos: { [sectionId: string]: any[] };
    voiceNotes: { [sectionId: string]: any[] };
  };
}

export default function SummaryInsightsCard({ evaluation, mediaBySection }: SummaryInsightsCardProps) {
  // Extract strengths (good ratings) and concerns (poor ratings)
  const getInsights = () => {
    const strengths: { label: string; categoryId: string }[] = [];
    const concerns: { label: string; categoryId: string }[] = [];

    if (!evaluation?.ratings) return { strengths, concerns };

    EVALUATION_CATEGORIES.forEach((category) => {
      category.items.forEach((item) => {
        const value = evaluation.ratings?.[category.id]?.[item.id];
        if (value === 'good') {
          strengths.push({ label: item.label, categoryId: category.id });
        } else if (value === 'poor') {
          concerns.push({ label: item.label, categoryId: category.id });
        }
      });
    });

    return {
      strengths: strengths.slice(0, 3),
      concerns: concerns.slice(0, 3),
    };
  };

  // Count total media
  const getMediaCounts = () => {
    let photos = 0;
    let voiceNotes = 0;
    let notes = 0;

    Object.values(mediaBySection.photos).forEach((arr) => {
      photos += arr.length;
    });

    Object.values(mediaBySection.voiceNotes).forEach((arr) => {
      voiceNotes += arr.length;
    });

    if (evaluation?.sectionNotes) {
      notes = Object.values(evaluation.sectionNotes).filter((n) => n && n.length > 0).length;
    }

    if (evaluation?.itemNotes) {
      Object.values(evaluation.itemNotes).forEach((categoryNotes: any) => {
        if (categoryNotes) {
          notes += Object.values(categoryNotes).filter((n) => n && (n as string).length > 0).length;
        }
      });
    }

    return { photos, voiceNotes, notes };
  };

  const { strengths, concerns } = getInsights();
  const mediaCounts = getMediaCounts();
  const hasContent = strengths.length > 0 || concerns.length > 0 || mediaCounts.photos > 0 || mediaCounts.voiceNotes > 0 || mediaCounts.notes > 0;

  if (!hasContent) {
    return null;
  }

  return (
    <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
      <div className="px-6 py-4 border-b border-gray-200">
        <h2 className="text-lg font-semibold text-gray-900">Summary Insights</h2>
      </div>

      {/* Strengths and Concerns */}
      {(strengths.length > 0 || concerns.length > 0) && (
        <div className="px-6 py-4 grid grid-cols-2 gap-6">
          {/* Strengths */}
          <div>
            <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">
              Strengths
            </h3>
            {strengths.length > 0 ? (
              <ul className="space-y-2">
                {strengths.map((item, index) => (
                  <li key={index} className="flex items-center gap-2">
                    <div className="w-5 h-5 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0">
                      <Check className="w-3 h-3 text-green-600" />
                    </div>
                    <span className="text-sm text-gray-700">{item.label}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-gray-400 italic">No strengths noted yet</p>
            )}
          </div>

          {/* Concerns */}
          <div>
            <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">
              Concerns
            </h3>
            {concerns.length > 0 ? (
              <ul className="space-y-2">
                {concerns.map((item, index) => (
                  <li key={index} className="flex items-center gap-2">
                    <div className="w-5 h-5 rounded-full bg-red-100 flex items-center justify-center flex-shrink-0">
                      <X className="w-3 h-3 text-red-600" />
                    </div>
                    <span className="text-sm text-gray-700">{item.label}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-gray-400 italic">No concerns noted yet</p>
            )}
          </div>
        </div>
      )}

      {/* Media Stats */}
      {(mediaCounts.photos > 0 || mediaCounts.voiceNotes > 0 || mediaCounts.notes > 0) && (
        <div className="px-6 py-3 bg-gray-50 border-t border-gray-100">
          <div className="flex items-center justify-center gap-6">
            {mediaCounts.photos > 0 && (
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <Camera className="w-4 h-4 text-gray-400" />
                <span>{mediaCounts.photos} photo{mediaCounts.photos !== 1 ? 's' : ''}</span>
              </div>
            )}
            {mediaCounts.voiceNotes > 0 && (
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <Mic className="w-4 h-4 text-gray-400" />
                <span>{mediaCounts.voiceNotes} voice note{mediaCounts.voiceNotes !== 1 ? 's' : ''}</span>
              </div>
            )}
            {mediaCounts.notes > 0 && (
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <FileText className="w-4 h-4 text-gray-400" />
                <span>{mediaCounts.notes} note{mediaCounts.notes !== 1 ? 's' : ''}</span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
