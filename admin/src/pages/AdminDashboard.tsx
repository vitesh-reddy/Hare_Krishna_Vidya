
import { lazy, Suspense, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Menu } from 'lucide-react';
import AdminSidebar from './components/AdminSidebar';
import DashboardOverview from './components/DashboardOverview';
import BlogManagement from './components/BlogManagement';
import JobManagement from './components/JobManagement';
import DonationSettings from './components/DonationSettings';
import KitManagement from './components/KitManagement';
import GroceryManagement from './components/GroceryManagement';
import { useAdminAuth } from '../contexts/AdminAuthContext';
import { Button } from '../TSX-src/components/ui/button';
import Loader from '../components/common/Loader';

const DonationInsights = lazy(() => import('./components/DonationInsights'));


const AdminDashboard = () => {
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const currentSection = searchParams.get('section') || 'dashboard';
  const { showLogoutDialog } = useAdminAuth();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const renderContent = () => {
    switch (currentSection) {
      case 'blog':
        return <BlogManagement />;
      case 'jobs':
        return <JobManagement />;
      case 'donations':
        return <KitManagement />;
      case 'grocery':
        return <GroceryManagement />;
      case 'insights':
        return (
          <Suspense fallback={<Loader size="inline" label="Loading donations" />}>
            <DonationInsights />
          </Suspense>
        );
      case 'profile':
        return <DonationSettings />;
      default:
        return <DashboardOverview />;
    }
  };

  return (
  <div className="min-h-screen bg-neutral-background font-inter text-neutral-foreground lg:flex">
    <div className="lg:w-[17.5rem] lg:shrink-0 lg:bg-cream">
      <AdminSidebar isOpen={isMenuOpen} onClose={() => setIsMenuOpen(false)} />
    </div>

    <div className="min-w-0 flex-1">
      <header className="sticky top-0 z-30 flex h-[4rem] items-center justify-between border-b border-border-light bg-neutral-background/95 px-[1rem] backdrop-blur-sm sm:px-[1.5rem] lg:hidden">
        <p className="font-inter text-[1.0625rem] font-bold">
          <span className="text-primary-blue">HARE KRISHNA</span>
          <span className="text-accent-yellow"> VIDYA</span>
        </p>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setIsMenuOpen(true)}
          aria-label="Open menu"
          aria-expanded={isMenuOpen}
          aria-controls="admin-sidebar"
          className="[&_svg]:size-[1.5rem]"
        >
          <Menu />
        </Button>
      </header>

      <main className="mx-auto w-full max-w-[90rem] px-[1rem] pb-[3rem] pt-[1.25rem] sm:px-[1.5rem] lg:px-[2.5rem] lg:pt-[2rem]">
        {showLogoutDialog && <LogoutDialog />}
        {renderContent()}
      </main>
    </div>
  </div>
)
};

export default AdminDashboard;


 const LogoutDialog = () => {
  const { logout, setShowLogoutDialog } = useAdminAuth();
  const navigate = useNavigate();

  const confirmLogout = () => {
    logout();
    navigate('/login');
    setShowLogoutDialog(false);
  }

  const cancelLogout = () => {
    setShowLogoutDialog(false);
  }
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#001b2c]/60 px-[1rem] backdrop-blur-sm">
        <div role="dialog" aria-modal="true" aria-labelledby="logout-title" className="w-full max-w-[26rem] rounded-[24px] bg-white p-[1.75rem] shadow-[0_24px_60px_rgba(0,27,44,0.25)]">
          <h3 id="logout-title" className="font-urbanist text-[1.375rem] font-bold text-neutral-foreground">
            Log out of the admin console?
          </h3>
          <p className="mt-[0.5rem] text-[0.9375rem] text-muted">
            You will need your email and password to sign back in.
          </p>
          <div className="mt-[1.5rem] flex justify-end gap-[0.5rem]">
            <Button variant="outline" onClick={cancelLogout}>
              Cancel
            </Button>
            <Button onClick={confirmLogout}>
              Log Out
            </Button>
          </div>
        </div>
      </div>
    )
}
