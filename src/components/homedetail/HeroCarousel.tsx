import { useState, useCallback } from 'react';
import { useSwipeable } from 'react-swipeable';
import { ChevronLeft, ChevronRight, Heart, Home as HomeIcon, Bed, Bath, Ruler } from 'lucide-react';
import { Home } from '../../types';

interface HeroCarouselProps {
  home: Home;
  photos: { signedUrl: string; caption?: string }[];
  isFavorite: boolean;
  onToggleFavorite: () => void;
}

export default function HeroCarousel({ 
  home, 
  photos, 
  isFavorite, 
  onToggleFavorite 
}: HeroCarouselProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isImageLoading, setIsImageLoading] = useState(true);

  const hasPhotos = photos.length > 0;

  const goToPrevious = useCallback(() => {
    setIsImageLoading(true);
    setCurrentIndex((prev) => (prev === 0 ? photos.length - 1 : prev - 1));
  }, [photos.length]);

  const goToNext = useCallback(() => {
    setIsImageLoading(true);
    setCurrentIndex((prev) => (prev === photos.length - 1 ? 0 : prev + 1));
  }, [photos.length]);

  const swipeHandlers = useSwipeable({
    onSwipedLeft: () => hasPhotos && photos.length > 1 && goToNext(),
    onSwipedRight: () => hasPhotos && photos.length > 1 && goToPrevious(),
    preventScrollOnSwipe: true,
    trackMouse: false,
  });

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(price);
  };

  return (
    <div 
      {...swipeHandlers}
      className="relative rounded-xl overflow-hidden touch-pan-y" 
      style={{ height: '320px' }}
    >
      {/* Background */}
      {hasPhotos ? (
        <div className="absolute inset-0">
          {isImageLoading && (
            <div className="absolute inset-0 bg-gray-200 animate-pulse" />
          )}
          <img
            src={photos[currentIndex].signedUrl}
            alt={photos[currentIndex].caption || `Photo ${currentIndex + 1}`}
            className={`w-full h-full object-cover transition-opacity duration-300 ${isImageLoading ? 'opacity-0' : 'opacity-100'}`}
            onLoad={() => setIsImageLoading(false)}
            loading="lazy"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
        </div>
      ) : (
        <div className="absolute inset-0 bg-gradient-to-br from-gray-200 to-gray-300">
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center">
              <div className="w-24 h-24 mx-auto mb-3 bg-gray-400/30 rounded-full flex items-center justify-center">
                <HomeIcon className="w-12 h-12 text-gray-400" />
              </div>
              <p className="text-gray-500 text-sm">No photos yet</p>
            </div>
          </div>
        </div>
      )}

      {/* Navigation arrows - hidden on mobile, visible on desktop */}
      {hasPhotos && photos.length > 1 && (
        <>
          <button
            onClick={goToPrevious}
            className="hidden md:flex absolute left-3 top-1/2 -translate-y-1/2 w-11 h-11 bg-white/90 backdrop-blur-sm rounded-full items-center justify-center shadow-md hover:bg-white transition-colors"
            aria-label="Previous photo"
          >
            <ChevronLeft className="w-5 h-5 text-gray-700" />
          </button>
          <button
            onClick={goToNext}
            className="hidden md:flex absolute right-3 top-1/2 -translate-y-1/2 w-11 h-11 bg-white/90 backdrop-blur-sm rounded-full items-center justify-center shadow-md hover:bg-white transition-colors"
            aria-label="Next photo"
          >
            <ChevronRight className="w-5 h-5 text-gray-700" />
          </button>
        </>
      )}

      {/* Photo indicators */}
      {hasPhotos && photos.length > 1 && (
        <div className="absolute bottom-20 left-1/2 -translate-x-1/2 flex gap-1.5">
          {photos.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentIndex(index)}
              className={`w-2 h-2 rounded-full transition-all ${
                index === currentIndex 
                  ? 'bg-white w-4' 
                  : 'bg-white/50 hover:bg-white/70'
              }`}
            />
          ))}
        </div>
      )}

      {/* Favorite button */}
      <button
        onClick={onToggleFavorite}
        className={`absolute top-4 right-4 w-11 h-11 rounded-full flex items-center justify-center shadow-lg transition-all ${
          isFavorite 
            ? 'bg-rose-500 hover:bg-rose-600' 
            : 'bg-white/90 backdrop-blur-sm hover:bg-white'
        }`}
      >
        <Heart
          className={`w-5 h-5 transition-colors ${
            isFavorite ? 'fill-white text-white' : 'text-gray-600'
          }`}
        />
      </button>

      {/* Stats overlay */}
      <div className="absolute bottom-4 left-4 right-4">
        <div className="flex items-center justify-center gap-2 flex-wrap">
          <div className="bg-white/90 backdrop-blur-sm rounded-full px-4 py-2 shadow-sm flex items-center gap-1.5">
            <span className="text-base font-bold text-gray-900">{formatPrice(home.price)}</span>
          </div>
          <div className="bg-white/90 backdrop-blur-sm rounded-full px-3 py-2 shadow-sm flex items-center gap-1.5">
            <Bed className="w-4 h-4 text-gray-500" />
            <span className="text-sm font-medium text-gray-700">{home.bedrooms}</span>
          </div>
          <div className="bg-white/90 backdrop-blur-sm rounded-full px-3 py-2 shadow-sm flex items-center gap-1.5">
            <Bath className="w-4 h-4 text-gray-500" />
            <span className="text-sm font-medium text-gray-700">{home.bathrooms}</span>
          </div>
          {home.squareFootage && (
            <div className="bg-white/90 backdrop-blur-sm rounded-full px-3 py-2 shadow-sm flex items-center gap-1.5">
              <Ruler className="w-4 h-4 text-gray-500" />
              <span className="text-sm font-medium text-gray-700">{home.squareFootage.toLocaleString()} sqft</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
