import { useState, useEffect } from 'react';
import { Edit2, ChevronLeft, ClipboardCheck } from 'lucide-react';
import { Home, HomeEvaluation } from '../../types';
import { loadHomes, updateHome, loadEvaluation, loadAllEvaluationMedia } from '../../lib/supabaseClient';
import { useToast } from '../ToastContainer';
import LoadingSpinner from '../LoadingSpinner';
import EditHomeModal from '../homedetail/EditHomeModal';
import HomeDetailsSection from '../homedetail/HomeDetailsSection';
import EvaluationDetailsSection from '../homedetail/EvaluationDetailsSection';
import HeroCarousel from '../homedetail/HeroCarousel';

import SummaryInsightsCard from '../homedetail/SummaryInsightsCard';
import { useAuth } from '../../contexts/AuthContext';

interface HomeDetailViewProps {
  homeId: string;
  onBack: () => void;
  onStartRating: () => void;
  onGoToInspection?: () => void;
}

export default function HomeDetailView({ homeId, onBack, onStartRating, onGoToInspection }: HomeDetailViewProps) {
  const { user } = useAuth();
  const { showSuccess, showError } = useToast();

  const [home, setHome] = useState<Home | null>(null);
  const [evaluation, setEvaluation] = useState<HomeEvaluation | null>(null);
  const [mediaBySection, setMediaBySection] = useState<{
    photos: { [sectionId: string]: any[] };
    voiceNotes: { [sectionId: string]: any[] };
  }>({ photos: {}, voiceNotes: {} });
  const [isLoading, setIsLoading] = useState(true);
  const [showEditModal, setShowEditModal] = useState(false);

  useEffect(() => {
    if (homeId && user?.id) {
      loadHomeData();
    } else if (homeId && !user) {
      setIsLoading(false);
    }
  }, [homeId, user?.id]);

  const loadHomeData = async () => {
    if (!homeId || !user?.id) return;

    setIsLoading(true);
    try {
      const { data: homes } = await loadHomes(user.id);
      const foundHome = homes?.find((h) => h.id === homeId);

      if (foundHome) {
        setHome(foundHome);

        const { data: evalData } = await loadEvaluation(homeId, user.id);
        if (evalData) {
          setEvaluation(evalData);
          
          // Load all media for the evaluation
          const mediaData = await loadAllEvaluationMedia(evalData.id);
          setMediaBySection({
            photos: mediaData.photos,
            voiceNotes: mediaData.voiceNotes,
          });
        }
      } else {
        showError('Home not found');
        onBack();
      }
    } catch (err) {
      console.error('Error loading home:', err);
      showError('Failed to load home details');
    } finally {
      setIsLoading(false);
    }
  };

  const handleToggleFavorite = async () => {
    if (!home) return;

    const newFavoriteState = !home.favorite;
    setHome({ ...home, favorite: newFavoriteState });
    await updateHome(home.id, { favorite: newFavoriteState });
  };

  const handleOfferIntentChange = async (intent: 'yes' | 'maybe' | 'no') => {
    if (!home) return;

    setHome({ ...home, offerIntent: intent });
    await updateHome(home.id, { offerIntent: intent });
    showSuccess('Offer intent updated');
  };

  const handleSaveHomeDetails = async (updates: Partial<Home>) => {
    if (!home) return;

    try {
      await updateHome(home.id, updates);
      setHome({ ...home, ...updates });
      showSuccess('Home details updated successfully');
      await loadHomeData();
    } catch (error) {
      console.error('Error updating home:', error);
      showError('Failed to update home details');
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!home) {
    return null;
  }

  // Get all photos from all sections for the hero carousel
  const getAllPhotos = () => {
    const allPhotos: { signedUrl: string; caption?: string }[] = [];
    Object.values(mediaBySection.photos).forEach((sectionPhotos) => {
      sectionPhotos.forEach((photo) => {
        allPhotos.push({ signedUrl: photo.signedUrl, caption: photo.caption });
      });
    });
    return allPhotos;
  };

  const heroPhotos = getAllPhotos();

  return (
    <div className="max-w-5xl mx-auto">
      {/* Back button */}
      <div className="mb-4">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors text-sm font-medium"
        >
          <ChevronLeft className="w-4 h-4" />
          Back to Browse
        </button>
      </div>

      {/* Hero Carousel */}
      <div className="mb-6">
        <HeroCarousel
          home={home}
          photos={heroPhotos}
          isFavorite={home.favorite || false}
          onToggleFavorite={handleToggleFavorite}
        />
      </div>

      {/* Address and Neighborhood */}
      <div className="text-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-1">{home.address}</h1>
        {home.neighborhood && (
          <p className="text-gray-600">{home.neighborhood}</p>
        )}
      </div>

      {/* Offer Intent */}
      <div className="bg-white rounded-lg border border-gray-200 p-5 mb-6">
        <p className="text-sm font-medium text-gray-700 mb-4 text-center">
          Would you make an offer on this home?
        </p>
        <div className="flex gap-3 justify-center">
          <button
            onClick={() => handleOfferIntentChange('yes')}
            className={`flex-1 max-w-[120px] px-6 py-2.5 rounded-lg font-medium transition-all ${
              home.offerIntent === 'yes'
                ? 'bg-green-500 text-white shadow-md'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Yes
          </button>
          <button
            onClick={() => handleOfferIntentChange('maybe')}
            className={`flex-1 max-w-[120px] px-6 py-2.5 rounded-lg font-medium transition-all ${
              home.offerIntent === 'maybe'
                ? 'bg-yellow-500 text-white shadow-md'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            Maybe
          </button>
          <button
            onClick={() => handleOfferIntentChange('no')}
            className={`flex-1 max-w-[120px] px-6 py-2.5 rounded-lg font-medium transition-all ${
              home.offerIntent === 'no'
                ? 'bg-red-500 text-white shadow-md'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            No
          </button>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <button
          onClick={onStartRating}
          className="flex flex-col items-center gap-2 p-4 bg-white border border-gray-200 rounded-lg hover:border-primary-300 hover:bg-primary-50/50 transition-all group"
        >
          <div className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center group-hover:bg-primary-200 transition-colors">
            <Edit2 className="w-5 h-5 text-primary-600" />
          </div>
          <div className="text-center">
            <p className="text-sm font-medium text-gray-900">
              {evaluation && evaluation.evaluationStatus !== 'not_started' ? 'Edit Rating' : 'Rate this Home'}
            </p>
            {evaluation && evaluation.completionPercentage > 0 && (
              <p className="text-xs text-gray-500">Continue ({evaluation.completionPercentage}%)</p>
            )}
          </div>
        </button>

        {onGoToInspection && (
          <button
            onClick={onGoToInspection}
            className="flex flex-col items-center gap-2 p-4 bg-white border border-gray-200 rounded-lg hover:border-primary-300 hover:bg-primary-50/50 transition-all group"
          >
            <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center group-hover:bg-blue-200 transition-colors">
              <ClipboardCheck className="w-5 h-5 text-blue-600" />
            </div>
            <div className="text-center">
              <p className="text-sm font-medium text-gray-900">Inspect this Home</p>
              <p className="text-xs text-gray-500">DIY checklist</p>
            </div>
          </button>
        )}
      </div>

      {/* Summary Insights Card */}
      <div className="mb-6">
        <SummaryInsightsCard evaluation={evaluation} mediaBySection={mediaBySection} />
      </div>

      {/* Details Sections */}
      <div className="space-y-6">
        <HomeDetailsSection home={home} onEdit={() => setShowEditModal(true)} />
        <EvaluationDetailsSection evaluation={evaluation} mediaBySection={mediaBySection} />
      </div>

      {showEditModal && home && (
        <EditHomeModal
          home={home}
          onClose={() => setShowEditModal(false)}
          onSave={handleSaveHomeDetails}
        />
      )}
    </div>
  );
}
