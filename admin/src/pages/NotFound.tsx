import { Link, useLocation } from "react-router-dom";
import { useEffect } from "react";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error("404 Error: User attempted to access non-existent route:", location.pathname);
  }, [location.pathname]);

  return (
    <div className="flex min-h-screen flex-col bg-neutral-background font-inter text-neutral-foreground">
      <header className="px-[1.5rem] py-[1.5rem] sm:px-[2.5rem]">
        <p className="text-[1.25rem] font-bold">
          <span className="text-primary-blue">HARE KRISHNA</span>
          <span className="text-accent-yellow"> VIDYA</span>
        </p>
      </header>
      <main className="flex flex-1 items-center justify-center px-[1rem] pb-[4rem]">
        <div className="w-full max-w-[32rem] rounded-[40px] bg-white p-[2rem] shadow-custom-mission-vision sm:p-[2.75rem]">
          <p className="font-urbanist text-[4rem] font-bold leading-none text-primary-blue">404</p>
          <h1 className="mt-[0.75rem] font-urbanist text-[1.75rem] font-bold">
            Page Not Found
          </h1>
          <p className="mt-[0.75rem] text-[0.9375rem] leading-relaxed text-muted">
            The page <code className="break-all rounded-[0.5rem] bg-cream px-[0.5rem] py-[0.125rem] text-[0.875rem] text-secondary-deep">{location.pathname}</code> doesn’t exist or has been moved. Check the address, or go back to the dashboard.
          </p>
          <Link
            to="/"
            className="mt-[2rem] inline-flex h-[2.75rem] items-center rounded-full bg-primary-background px-[1.5rem] text-[0.9375rem] font-semibold text-white transition-colors hover:bg-primary-light focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-background focus-visible:ring-offset-2"
          >
            Back to Dashboard
          </Link>
        </div>
      </main>
    </div>
  );
};

export default NotFound;
