import { Calendar, Search, Home, BookOpen, MessageCircle } from 'lucide-react';
import { NavItem } from '../types';

interface BottomTabBarProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
}

const navItems: NavItem[] = [
  { id: 'plan', label: 'Plan', icon: Calendar },
  { id: 'evaluate', label: 'Evaluate', icon: Search },
  { id: 'select', label: 'Select', icon: Home },
  { id: 'guide', label: 'Guide', icon: BookOpen },
  { id: 'ai', label: 'AI', icon: MessageCircle },
];

export default function BottomTabBar({ activeTab, onTabChange }: BottomTabBarProps) {
  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-50" style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}>
      <div className="flex items-center justify-around px-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onTabChange(item.id)}
              className={`flex flex-col items-center justify-center gap-0.5 py-2 px-2 rounded-lg transition-colors min-w-[56px] min-h-[52px] active:bg-gray-100 ${
                isActive ? 'text-primary-400' : 'text-gray-500'
              }`}
              aria-label={item.label}
              aria-current={isActive ? 'page' : undefined}
            >
              <Icon className={`w-5 h-5 ${isActive ? 'stroke-[2.5]' : ''}`} />
              <span className={`text-[10px] leading-tight ${isActive ? 'font-semibold' : 'font-medium'}`}>{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
