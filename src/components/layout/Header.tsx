import { useLocation } from 'react-router-dom';
import { Menu } from 'lucide-react';
import { navItems } from './nav';

const Header = ({ onMenuClick }: { onMenuClick: () => void }) => {
  const { pathname } = useLocation();
  const title = navItems.find((i) => i.to === pathname)?.label ?? 'Not Found';

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-border bg-surface/80 px-4 backdrop-blur lg:px-6">
      <button
        onClick={onMenuClick}
        aria-label="Open menu"
        className="rounded-lg p-2 text-muted hover:bg-background lg:hidden"
      >
        <Menu className="size-5" />
      </button>
      <h1 className="text-base font-semibold">{title}</h1>
    </header>
  );
};

export default Header;
