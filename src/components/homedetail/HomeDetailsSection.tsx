import { MapPin, DollarSign, Bed, Bath, Calendar, Ruler, Home as HomeIcon, Receipt } from 'lucide-react';
import { Home } from '../../types';

interface HomeDetailsSectionProps {
  home: Home;
  onEdit?: () => void;
}

export default function HomeDetailsSection({ home, onEdit }: HomeDetailsSectionProps) {
  const formatCurrency = (value: number): string => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  const detailItems = [
    { icon: HomeIcon, label: 'Address', value: home.address },
    { icon: MapPin, label: 'Neighborhood', value: home.neighborhood || '—' },
    { icon: DollarSign, label: 'Asking Price', value: formatCurrency(home.price), highlight: true },
    { icon: Bed, label: 'Bedrooms', value: home.bedrooms },
    { icon: Bath, label: 'Bathrooms', value: home.bathrooms },
    { icon: Calendar, label: 'Year Built', value: home.yearBuilt || '—' },
    { icon: Receipt, label: 'Property Taxes', value: home.propertyTaxes ? formatCurrency(home.propertyTaxes) : '—' },
    { icon: Ruler, label: 'Square Feet', value: home.squareFootage ? home.squareFootage.toLocaleString() : '—' },
  ];

  return (
    <div className="bg-white rounded-lg border border-gray-200">
      <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-gray-900">Home Details</h2>
        {onEdit && (
          <button
            onClick={onEdit}
            className="text-sm text-primary-600 hover:text-primary-700 font-medium"
          >
            Edit
          </button>
        )}
      </div>
      <div className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {detailItems.map((item, index) => {
            const Icon = item.icon;
            return (
              <div
                key={index}
                className="flex items-start gap-3 p-3 rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors"
              >
                <div className="w-8 h-8 rounded-full bg-white border border-gray-200 flex items-center justify-center flex-shrink-0">
                  <Icon className="w-4 h-4 text-gray-500" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-gray-500 uppercase tracking-wide">{item.label}</p>
                  <p className={`text-sm font-medium truncate ${item.highlight ? 'text-primary-600 text-base' : 'text-gray-900'}`}>
                    {item.value}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
