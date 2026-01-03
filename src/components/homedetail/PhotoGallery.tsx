import { useState } from 'react';
import { Camera } from 'lucide-react';
import MediaLightbox from './MediaLightbox';

interface Photo {
  id: string;
  signedUrl: string | null;
  caption?: string;
  created_at: string;
}

interface PhotoGalleryProps {
  photos: Photo[];
  categoryTitle: string;
}

export default function PhotoGallery({ photos, categoryTitle }: PhotoGalleryProps) {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const validPhotos = photos.filter((p) => p.signedUrl);

  if (validPhotos.length === 0) {
    return null;
  }

  return (
    <>
      <div className="mt-4 pt-4 border-t border-gray-100">
        <div className="flex items-center gap-2 mb-3">
          <Camera className="w-4 h-4 text-gray-500" />
          <span className="text-xs font-medium text-gray-500 uppercase tracking-wide">
            Photos ({validPhotos.length})
          </span>
        </div>
        <div className="grid grid-cols-4 sm:grid-cols-5 md:grid-cols-6 gap-2">
          {validPhotos.map((photo, index) => (
            <button
              key={photo.id}
              onClick={() => setLightboxIndex(index)}
              className="aspect-square rounded-lg overflow-hidden bg-gray-100 hover:ring-2 hover:ring-primary-400 transition-all focus:outline-none focus:ring-2 focus:ring-primary-400"
            >
              <img
                src={photo.signedUrl!}
                alt={photo.caption || `${categoryTitle} photo ${index + 1}`}
                className="w-full h-full object-cover"
                loading="lazy"
              />
            </button>
          ))}
        </div>
      </div>

      {lightboxIndex !== null && (
        <MediaLightbox
          photos={validPhotos}
          initialIndex={lightboxIndex}
          onClose={() => setLightboxIndex(null)}
        />
      )}
    </>
  );
}
