import { useEffect } from 'react';
import { LayoutDashboard, Newspaper, Briefcase, Gift, ShoppingBasket, UserRound, LogOut, X, ExternalLink, HandHeart } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Separator } from '../../TSX-src/components/ui/separator';
import { Button } from '../../TSX-src/components/ui/button';
import { useAdminAuth } from '../../contexts/AdminAuthContext';

interface AdminSidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

const AdminSidebar = ({ isOpen, onClose }: AdminSidebarProps) => {
  const navigate = useNavigate();
  const location = useLocation();

  const { adminInfo, setShowLogoutDialog } = useAdminAuth();

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const handleLogout = () => {
    onClose();
    setShowLogoutDialog(true);
  }

  const navigationGroups = [
    {
      label: null,
      items: [{ label: 'Dashboard', icon: LayoutDashboard, path: '/', section: 'dashboard' }],
    },
    {
      label: 'Giving',
      items: [
        { label: 'Donations', icon: HandHeart, path: '/', section: 'insights' },
        { label: 'Donation Kits', icon: Gift, path: '/', section: 'donations' },
        { label: 'Grocery Items', icon: ShoppingBasket, path: '/', section: 'grocery' },
      ],
    },
    {
      label: 'Stories & Careers',
      items: [
        { label: 'Blogs', icon: Newspaper, path: '/', section: 'blog' },
        { label: 'Jobs & Applications', icon: Briefcase, path: '/', section: 'jobs' },
      ],
    },
    {
      label: 'Account',
      items: [{ label: 'Profile', icon: UserRound, path: '/', section: 'profile' }],
    },
  ];

  const handleNavigation = (section: string) => {
    const searchParams = new URLSearchParams();
    searchParams.set('section', section);
    navigate(`/?${searchParams.toString()}`);
    onClose();
  };

  const getCurrentSection = () => {
    const searchParams = new URLSearchParams(location.search);
    return searchParams.get('section') || 'dashboard';
  };

  const adminName = adminInfo?.name || '';

  return (
    <>
      <div
        className={`fixed inset-0 z-40 bg-[#001b2c]/50 lg:hidden ${isOpen ? 'block' : 'hidden'}`}
        onClick={onClose}
        aria-hidden="true"
      />

      <aside
        id="admin-sidebar"
        className={`fixed inset-y-0 left-0 z-50 flex w-[19rem] flex-col bg-cream font-inter transition-transform duration-300 motion-reduce:transition-none lg:visible lg:sticky lg:top-0 lg:z-auto lg:h-screen lg:translate-x-0 lg:w-[17.5rem] lg:shadow-none ${
          isOpen ? 'visible translate-x-0 shadow-[0_24px_60px_rgba(0,27,44,0.3)]' : 'invisible -translate-x-full'
        }`}
      >
        <div className="flex items-start justify-between gap-[0.5rem] px-[1rem] pb-[1rem] pt-[1.25rem]">
          <button
            type="button"
            onClick={() => handleNavigation('dashboard')}
            className="flex items-center gap-[0.75rem] rounded-[20px] p-[0.25rem] pr-[0.75rem] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-background"
          >
            <span aria-hidden="true" className="flex h-[2.75rem] w-[2.75rem] shrink-0 items-center justify-center rounded-full bg-accent shadow-[0_6px_16px_rgba(244,162,97,0.45)]">
              <span className="text-[1.125rem] font-semibold text-primary-blue">हरे</span>
            </span>
            <span>
              <span className="block whitespace-nowrap text-[1.0625rem] font-bold leading-tight">
                <span className="text-primary-blue">HARE KRISHNA</span>
                <span className="text-accent-yellow"> VIDYA</span>
              </span>
              <span className="mt-[0.125rem] block text-[0.8125rem] text-muted">Admin console</span>
            </span>
          </button>
          <Button variant="ghost" size="icon" onClick={onClose} aria-label="Close menu" className="-mr-[0.25rem] mt-[0.25rem] lg:hidden">
            <X />
          </Button>
        </div>

        <nav aria-label="Admin sections" className="flex-1 overflow-y-auto border-t border-cream-dark px-[0.75rem] pb-[1rem] pt-[0.75rem]">
          {navigationGroups.map((group, groupIndex) => (
            <div key={group.label || 'main'}>
              {group.label && (
                <p id={`nav-group-${groupIndex}`} className="px-[1rem] pb-[0.375rem] pt-[1rem] text-[0.75rem] font-semibold text-[#6b6158]">
                  {group.label}
                </p>
              )}
              <ul aria-labelledby={group.label ? `nav-group-${groupIndex}` : undefined} className="space-y-[0.125rem]">
                {group.items.map((item) => {
                  const isActive = getCurrentSection() === item.section;
                  const Icon = item.icon;

                  return (
                    <li key={item.section}>
                      <Button
                        variant="ghost"
                        aria-current={isActive ? 'page' : undefined}
                        className={`group h-[2.75rem] w-full justify-start gap-[0.625rem] px-[0.375rem] text-[0.9375rem] ${
                          isActive
                            ? "bg-accent text-primary-blue shadow-[0_6px_16px_rgba(244,162,97,0.35)] hover:bg-accent"
                            : "font-medium text-[#3d4a55] hover:bg-white/80 hover:text-primary-blue"
                        }`}
                        onClick={() => handleNavigation(item.section)}
                      >
                        <span
                          aria-hidden="true"
                          className={`flex h-[2rem] w-[2rem] shrink-0 items-center justify-center rounded-full transition-colors ${
                            isActive ? 'bg-white/70 text-secondary-deep' : 'text-[#5b6670] group-hover:bg-cream group-hover:text-secondary-deep'
                          }`}
                        >
                          <Icon className="!size-[1.0625rem]" />
                        </span>
                        {item.label}
                      </Button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        <div className="space-y-[1rem] px-[1rem] pb-[1.25rem] pt-[0.75rem]">
          <a
            href="https://hare-krishna-vidya.vercel.app"
            target="_blank"
            rel="noopener noreferrer"
            className="group relative block overflow-hidden rounded-[20px] bg-[#001b2c] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-background focus-visible:ring-offset-2 focus-visible:ring-offset-cream"
          >
            <img
              src="/assets/Home Hero Image.png"
              alt=""
              className="h-[5.25rem] w-full object-cover object-[60%_30%] opacity-80 transition-opacity duration-300 group-hover:opacity-95"
            />
            <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-[#001b2c]/90 via-[#001b2c]/40 to-[#001b2c]/0" />
            <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-[0.5rem] p-[0.75rem] text-white">
              <span>
                <span className="block font-urbanist text-[0.9375rem] font-bold leading-tight">Open the donor site</span>
                <span className="block text-[0.75rem] text-white/85">hare-krishna-vidya.vercel.app</span>
              </span>
              <ExternalLink aria-hidden="true" className="mb-[0.125rem] h-[1rem] w-[1rem] shrink-0" />
            </span>
            <span className="sr-only">(opens in a new tab)</span>
          </a>

          <Separator className="bg-cream-dark" />

          <div className="flex items-center gap-[0.75rem]">
            <div aria-hidden="true" className="flex h-[2.5rem] w-[2.5rem] shrink-0 items-center justify-center rounded-full bg-primary-background font-urbanist text-[1rem] font-bold text-white">
              {adminName.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[0.875rem] font-semibold text-neutral-foreground">{adminName}</p>
              <p className="truncate text-[0.8125rem] text-muted">{adminInfo?.email}</p>
            </div>
            <Button onClick={handleLogout} variant="outline" size="icon" aria-label="Log out" title="Log out">
              <LogOut />
            </Button>
          </div>
        </div>
      </aside>
    </>
  );
};

export default AdminSidebar;
