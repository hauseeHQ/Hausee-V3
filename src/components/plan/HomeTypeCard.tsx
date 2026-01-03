import { Check, Building2 } from 'lucide-react';
import { PropertyType } from '../../types';
import { FreeholdTownhouseIcon, SemiDetachedIcon, DetachedIcon } from '../icons/PropertyIcons';

interface HomeTypeCardProps {
  type: PropertyType;
  label: string;
  selected: boolean;
  onSelect: () => void;
}

const ICON_MAP = {
  'condo': Building2,
  'freehold-townhouse': FreeholdTownhouseIcon,
  'semi-detached': SemiDetachedIcon,
  'detached': DetachedIcon,
};

export default function HomeTypeCard({
  type,
  label,
  selected,
  onSelect,
}: HomeTypeCardProps) {
  const Icon = ICON_MAP[type];

  return (
    <button
      type="button"
      onClick={onSelect}
      className={`relative min-h-[80px] md:min-h-[100px] p-3 md:p-4 rounded-xl border-2 transition-all touch-manipulation ${
        selected
          ? 'border-primary bg-primary/5 shadow-sm'
          : 'border-border bg-card hover:border-primary/40 hover:bg-muted/50'
      }`}
    >
      {selected && (
        <div className="absolute top-1.5 right-1.5 md:top-2 md:right-2 w-5 h-5 md:w-6 md:h-6 rounded-full bg-primary flex items-center justify-center">
          <Check className="w-3 h-3 md:w-4 md:h-4 text-primary-foreground" />
        </div>
      )}
      <div className="flex flex-col items-center justify-center gap-1.5 md:gap-2 h-full">
        <Icon
          className={`w-7 h-7 md:w-9 md:h-9 ${
            selected ? 'text-primary' : 'text-muted-foreground'
          }`}
        />
        <span
          className={`text-xs md:text-sm font-medium text-center leading-tight ${
            selected ? 'text-primary' : 'text-foreground'
          }`}
        >
          {label}
        </span>
      </div>
    </button>
  );
}
