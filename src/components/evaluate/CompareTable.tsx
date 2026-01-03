import { Star, Plus, X } from 'lucide-react';
import { EVALUATION_CATEGORIES } from '../../data/evaluationCategories';
import { CompareCell } from './CompareCell';

interface Home {
  id: string;
  address: string;
  city?: string;
  province?: string;
  postal_code?: string | null;
  price: number | null;
  bedrooms: number | null;
  bathrooms: number | null;
  square_feet?: number | null;
  square_footage?: number | null;
  year_built: number | null;
  feature_image_url?: string | null;
  primary_photo?: string | null;
  evaluation_status: string | null;
  overall_rating: number | null;
  offer_intent: string | null;
}

interface HomeEvaluation {
  home_id: string;
  ratings: {
    [categoryId: string]: {
      [itemId: string]: string | number | boolean;
    };
  };
  item_notes: {
    [itemId: string]: string;
  };
  section_notes: {
    [categoryId: string]: string;
  };
  overall_rating: number | null;
}

interface CompareData {
  home: Home;
  evaluation: HomeEvaluation | null;
}

interface CompareTableProps {
  compareData: CompareData[];
  onBack?: () => void;
  availableHomes?: Home[];
  onAddHome?: (homeId: string) => Promise<{ success: boolean; error?: string }>;
  onRemoveHome?: (homeId: string) => Promise<{ success: boolean; error?: string }>;
}

export function CompareTable({ compareData, onBack, availableHomes = [], onAddHome, onRemoveHome }: CompareTableProps) {
  const showAddHomePrompt = compareData.length === 2;

  const handleHomeSelect = async (homeId: string) => {
    if (onAddHome) {
      await onAddHome(homeId);
    }
  };

  const handleRemoveHome = async (homeId: string) => {
    if (onRemoveHome) {
      await onRemoveHome(homeId);
    }
  };


  const renderStars = (rating: number | null) => {
    if (!rating) return <span className="text-sm text-gray-400">Not rated</span>;

    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 >= 0.5;

    return (
      <div className="flex items-center gap-0.5">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`w-4 h-4 ${
              star <= fullStars
                ? 'fill-amber-400 text-amber-400'
                : star === fullStars + 1 && hasHalfStar
                ? 'fill-amber-400/50 text-amber-400'
                : 'fill-gray-200 text-gray-200'
            }`}
          />
        ))}
        <span className="text-sm font-semibold text-gray-800 ml-1.5">{rating.toFixed(1)}</span>
      </div>
    );
  };

  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse">
        <thead>
          {/* Property Header Cards Row */}
          <tr className="bg-white border-b border-gray-200">
            <th className="sticky left-0 z-20 bg-white px-4 py-6 text-left w-56 border-r border-gray-100">
              <span className="text-xs font-medium text-gray-400 uppercase tracking-wider">Compare</span>
            </th>
            {compareData.map((data) => (
              <th key={data.home.id} className="px-4 py-4 min-w-[300px]">
                {/* Property Card */}
                <div className="relative bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden hover:shadow-md transition-shadow">
                  {/* Remove Button */}
                  {compareData.length > 2 && (
                    <button
                      onClick={() => handleRemoveHome(data.home.id)}
                      className="absolute top-2 right-2 z-10 w-7 h-7 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center shadow-sm hover:bg-red-50 hover:text-red-600 transition-colors"
                      aria-label="Remove from comparison"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                  
                  {/* Image with Offer Intent Ribbon */}
                  <div className="relative h-36">
                    {data.home.feature_image_url ? (
                      <img
                        src={data.home.feature_image_url}
                        alt={data.home.address}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center">
                        <span className="text-gray-400 text-sm">No image</span>
                      </div>
                    )}
                    {/* Gradient Overlay */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
                    
                    {/* Offer Intent Ribbon */}
                    {data.home.offer_intent && (
                      <div className={`absolute top-3 left-0 px-3 py-1 text-xs font-bold text-white shadow-sm ${
                        data.home.offer_intent === 'yes' ? 'bg-green-500' :
                        data.home.offer_intent === 'maybe' ? 'bg-amber-500' : 'bg-gray-500'
                      }`} style={{ borderRadius: '0 4px 4px 0' }}>
                        {data.home.offer_intent === 'yes' ? '★ Top Pick' :
                         data.home.offer_intent === 'maybe' ? 'Considering' : 'Unlikely'}
                      </div>
                    )}
                    
                    {/* Price Badge */}
                    <div className="absolute bottom-3 left-3 right-3">
                      <span className="text-xl font-bold text-white drop-shadow-lg">
                        {data.home.price ? `$${data.home.price.toLocaleString()}` : 'Price TBD'}
                      </span>
                    </div>
                  </div>
                  
                  {/* Card Content */}
                  <div className="p-4">
                    <h3 className="font-semibold text-gray-900 text-sm leading-tight mb-1 line-clamp-1">
                      {data.home.address}
                    </h3>
                    <p className="text-xs text-gray-500 mb-3">
                      {data.home.city}{data.home.province ? `, ${data.home.province}` : ''}
                    </p>
                    
                    {/* Quick Stats */}
                    <div className="flex items-center gap-3 text-xs text-gray-600 mb-3">
                      <span>{data.home.bedrooms || '—'} bed</span>
                      <span className="text-gray-300">•</span>
                      <span>{data.home.bathrooms || '—'} bath</span>
                      {data.home.square_feet && (
                        <>
                          <span className="text-gray-300">•</span>
                          <span>{data.home.square_feet.toLocaleString()} sqft</span>
                        </>
                      )}
                    </div>
                    
                    {/* Rating */}
                    <div className="flex justify-center pt-2 border-t border-gray-100">
                      {renderStars(data.evaluation?.overall_rating || data.home.overall_rating)}
                    </div>
                  </div>
                </div>
              </th>
            ))}
            
            {/* Add Third Home Card */}
            {showAddHomePrompt && (
              <th className="px-4 py-4 min-w-[300px]">
                <div className="relative bg-gradient-to-br from-primary-50 to-white rounded-xl border-2 border-dashed border-primary-200 overflow-hidden h-full min-h-[280px] flex flex-col items-center justify-center p-6 hover:border-primary-300 hover:bg-primary-50/50 transition-all duration-200 group">
                  {/* Decorative Background */}
                  <div className="absolute top-0 right-0 w-32 h-32 bg-primary-100/50 rounded-full -translate-y-1/2 translate-x-1/2" />
                  <div className="absolute bottom-0 left-0 w-24 h-24 bg-primary-100/30 rounded-full translate-y-1/2 -translate-x-1/2" />
                  
                  <div className="relative z-10 flex flex-col items-center">
                    <div className="w-16 h-16 rounded-full bg-primary-100 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform shadow-sm">
                      <Plus className="w-8 h-8 text-primary-500" />
                    </div>
                    <p className="font-semibold text-gray-800 mb-1 text-center">
                      Add Third Home
                    </p>
                    <p className="text-xs text-gray-500 mb-4 text-center">
                      Get the full picture
                    </p>
                    
                    {availableHomes.length > 0 ? (
                      <select
                        onChange={(e) => {
                          if (e.target.value) {
                            handleHomeSelect(e.target.value);
                          }
                        }}
                        className="w-full max-w-[200px] px-3 py-2.5 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-400 focus:border-transparent bg-white shadow-sm cursor-pointer"
                        defaultValue=""
                      >
                        <option value="" disabled>Select a home...</option>
                        {availableHomes.map((home) => (
                          <option key={home.id} value={home.id}>
                            {home.address}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <button
                        onClick={onBack}
                        className="px-5 py-2.5 text-sm bg-primary-500 text-white rounded-lg hover:bg-primary-600 font-medium transition-colors shadow-sm"
                      >
                        Browse More Homes
                      </button>
                    )}
                  </div>
                </div>
              </th>
            )}
          </tr>
        </thead>

        <tbody>
          {/* Category Sections */}
          {EVALUATION_CATEGORIES.map((category) => (
            <>
              {/* Category Header */}
              <tr key={`category-${category.id}`} className="bg-white border-b border-gray-100">
                <td
                  colSpan={showAddHomePrompt ? compareData.length + 2 : compareData.length + 1}
                  className="sticky left-0 z-10"
                >
                  <div className="flex items-center gap-3 px-4 py-3">
                    <div className="w-1 h-6 bg-primary-400 rounded-full" />
                    <span className="font-semibold text-gray-900 text-sm">{category.title}</span>
                    <span className="text-xs text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">
                      {category.items.length} items
                    </span>
                  </div>
                </td>
              </tr>
              
              {/* Category Items */}
              {category.items.map((item) => (
                <tr
                  key={`${category.id}-${item.id}`}
                  className="border-b border-gray-100 hover:bg-gray-50/50 transition-colors"
                >
                  <td className="sticky left-0 z-10 bg-white px-4 py-3 text-sm text-gray-600 border-r border-gray-50">
                    {item.label}
                  </td>
                  {compareData.map((data) => {
                    const value = data.evaluation?.ratings?.[category.id]?.[item.id];
                    const note = data.evaluation?.item_notes?.[item.id];
                    return (
                      <td key={data.home.id} className="px-4 py-3 bg-white">
                        <CompareCell value={value} type={item.type} note={note} />
                      </td>
                    );
                  })}
                  {showAddHomePrompt && <td className="px-4 py-3 bg-gray-50/30"></td>}
                </tr>
              ))}
            </>
          ))}
        </tbody>
      </table>
    </div>
  );
}
