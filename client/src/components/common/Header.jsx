import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ChevronDown, HandHeart, Heart, Package } from 'lucide-react';
import CartButton from '../../TSX-src/components/CartButton';
import CreateCampaignButton from './CreateCampaignButton';

const donateOptions = [
  { path: '/donate-amount', label: 'Donate Amount', description: 'Annadaan, Vidya Daan or Sponsor a Child', icon: HandHeart },
  { path: '/donate-items', label: 'Donate Items', description: 'Essential kits and grocery items', icon: Package },
];

const Header = () => {
  const location = useLocation();
  console.log(location);  
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isDonateMenuOpen, setIsDonateMenuOpen] = useState(false);

  const isActive = (path) => location.pathname === path;
  const toggleMobileMenu = () => setIsMobileMenuOpen(!isMobileMenuOpen);

  return (
    <header className=" fixed top-0 left-0 right-0 bg-neutral-background py-6 px-6 lg:px-4 xl:px-6 sm:px-12 z-[1000]">
      <div className="w-full flex items-center justify-between">
        {/* Logo */}
        <div className="flex items-center">
          <Link to="/" className="text-[1.3rem] lg:text-[1.125rem] xl:text-[1.3rem] font-bold font-inter">
            <span className="text-primary-blue">HARE KRISHNA</span>
            <span className="text-black"> </span>
            <span className="text-accent-yellow">VIDYA</span>
          </Link>
        </div>

        {/* Right side: Nav + Cart + Donate */}
        <div className="w-full flex items-center justify-end flex-1 space-x-[1rem] lg:space-x-[14rem] xl:space-x-[10rem] 2xl:space-x-[10rem]">
          {/* Desktop Nav */}
          <nav className="hidden lg:flex items-center lg:space-x-[1rem] xl:space-x-[1.5rem]">
            {[
              { path: '/', label: 'Home' },
              { path: '/about-us', label: 'About Us' },
              { path: '/our-initiative', label: 'Our Initiative' },
              { path: '/gallery', label: 'Gallery' }, 
              { path: '/blogs', label: 'Blogs' }, 
              { path: '/contact', label: 'Contact Us' },
              // { path: '/advertforcampaign', label: 'Campaign' }
            ].map((item, idx) => (
              <Link
                key={idx}
                to={item.path}
                className={`font-medium font-inter text-[0.8rem] transition-colors ${
                  isActive(item.path)
                    ? 'text-secondary-orange'
                    : 'text-neutral-dark hover:text-secondary-orange'
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          {/* Cart + Donate */}
          <div className="hidden lg:flex items-center">
            <CartButton />
            {/* <CreateCampaignButton /> */}
            <div
              className="relative ml-[0.5rem] mr-[0.25rem]"
              onMouseEnter={() => setIsDonateMenuOpen(true)}
              onMouseLeave={() => setIsDonateMenuOpen(false)}
              onBlur={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget)) setIsDonateMenuOpen(false);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Escape') {
                  setIsDonateMenuOpen(false);
                  e.currentTarget.querySelector('button')?.focus();
                }
              }}
            >
              <button
                type="button"
                aria-expanded={isDonateMenuOpen}
                aria-controls="donate-menu"
                onClick={() => setIsDonateMenuOpen(true)}
                className="inline-flex items-center gap-[0.5rem] rounded-full bg-[#c24b2e] py-[0.75rem] pl-[1.25rem] pr-[1rem] font-inter text-[0.875rem] font-semibold text-white shadow-[0_10px_24px_-10px_rgba(194,75,46,0.7)] hover:bg-[#a63f26] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0b3954] focus-visible:ring-offset-2"
              >
                <Heart className="h-[1rem] w-[1rem] fill-current" aria-hidden="true" />
                Donate Now
                <ChevronDown
                  className={`h-[1rem] w-[1rem] transition-transform duration-200 ${isDonateMenuOpen ? 'rotate-180' : ''}`}
                  aria-hidden="true"
                />
              </button>
              {isDonateMenuOpen && (
                <div id="donate-menu" className="absolute right-0 top-full pt-[0.75rem]">
                  <ul className="w-[19rem] rounded-[1.5rem] bg-white p-[0.5rem] shadow-custom-mission-vision">
                    {donateOptions.map(({ path, label, description, icon: Icon }) => (
                      <li key={path}>
                        <Link
                          to={path}
                          onClick={() => setIsDonateMenuOpen(false)}
                          className="flex items-start gap-[0.875rem] rounded-[1rem] p-[0.75rem] hover:bg-[#f4a261]/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0b3954]"
                        >
                          <span className="flex h-[2.5rem] w-[2.5rem] shrink-0 items-center justify-center rounded-full bg-[#F4A261]/40">
                            <Icon className="h-[1.25rem] w-[1.25rem] text-[#0b3954]" aria-hidden="true" />
                          </span>
                          <span>
                            <span className="block font-urbanist text-[1rem] font-bold text-[#2c2c2c]">{label}</span>
                            <span className="block font-inter text-[0.8125rem] text-[#656565]">{description}</span>
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Mobile Menu button (Hamburger) */}
        <div className="flex items-center lg:hidden">
          <CartButton />
          <button 
            onClick={toggleMobileMenu}
            className="relative w-[1.75rem] h-[2rem] p-[0.5rem] ml-2 text-accent-yellow"
            aria-label="Toggle mobile menu"
          >
            <span
              className={`block absolute h-[3px] w-full rounded-[0.5rem] bg-current transform transition duration-500 ${
                isMobileMenuOpen ? 'rotate-45 top-[0.875rem]' : 'top-[0.375rem]'
              }`}
            />
            <span
              className={`block absolute h-[3px] w-full rounded-[0.5rem] bg-current transform transition duration-500 ${
                isMobileMenuOpen ? 'opacity-0' : 'top-[0.875rem]'
              }`}
            />
            <span
              className={`block absolute h-[3px] w-full rounded-[0.5rem] bg-current transform transition duration-500 ${
                isMobileMenuOpen ? '-rotate-45 top-[0.875rem]' : 'top-[1.375rem]'
              }`}
            />
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-40">
          {/* Overlay */}
          <div
            className="absolute inset-0 bg-transparent"
            onClick={() => setIsMobileMenuOpen(false)}
          />

          {/* Menu Panel (with animation on container) */}
          <div
            className="absolute top-[4.5rem] left-0 w-full bg-neutral-background border-t border-border-light z-50 overflow-y-auto transition-all duration-500 ease-in-out"
          >
            <nav className="flex flex-col py-4 px-4">
              {[
                { path: '/', label: 'Home' },
                { path: '/about-us', label: 'About Us' },
                { path: '/our-initiative', label: 'Our Initiative' },
                { path: '/gallery', label: 'Gallery' },
                { path: '/admin', label: 'Admin' },
                { path: '/blogs', label: 'Blogs' },
                { path: '/contact', label: 'Contact Us' },
                { path: '/advertforcampaign', label: 'Campaigns' }
              ].map((item, index) => (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={toggleMobileMenu}
                  className="font-medium font-inter text-[0.75rem] text-center py-2 transition-all duration-500 ease-in-out transform translate-x-[100%] opacity-0"
                  style={{
                    animation: `slideIn 0.4s ease forwards`,
                    animationDelay: `${index * 75}ms`,
                  }}
                >
                  {item.label}
                </Link>
              ))}

              <div
                className="transition-all duration-500 ease-in-out transform translate-x-[100%] opacity-0"
                style={{
                  animation: `slideIn 0.4s ease forwards`,
                  animationDelay: `${600}ms`,
                }}
              >
                <div className='w-full flex justify-center'>
                  {/* <CreateCampaignButton /> */}
                </div>
              </div>

              {donateOptions.map(({ path, label, icon: Icon }, i) => (
                <div
                  key={path}
                  className="flex justify-center pt-4 px-[4rem] transition-all duration-500 ease-in-out transform translate-x-[100%] opacity-0"
                  style={{
                    animation: `slideIn 0.4s ease forwards`,
                    animationDelay: `${675 + i * 75}ms`,
                  }}
                >
                  <Link
                    to={path}
                    onClick={toggleMobileMenu}
                    className={`flex w-full max-w-[20rem] items-center justify-center gap-[0.5rem] rounded-full px-[1.5rem] py-[0.875rem] font-inter text-[0.9375rem] font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0b3954] focus-visible:ring-offset-2 ${
                      i === 0
                        ? 'bg-[#c24b2e] text-white hover:bg-[#a63f26]'
                        : 'border border-[#0b3954]/30 bg-white text-[#0b3954] hover:border-[#0b3954]'
                    }`}
                  >
                    <Icon className="h-[1.125rem] w-[1.125rem]" aria-hidden="true" />
                    {label}
                  </Link>
                </div>
              ))}
            </nav>
          </div>
        </div>
      )}
    </header>
  );
};

export default Header;
