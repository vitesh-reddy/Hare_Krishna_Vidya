import React, { useState } from 'react';          
import ForgotPasswordForm from './ForgotPasswordForm';
import LoginForm from './LoginForm';

const AuthPage = () => {
  const [mode, setMode] = useState('login');

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#001b2c] font-inter">
      <img
        src="/assets/Home Hero Image.png"
        alt=""
        className="absolute inset-0 h-full w-full object-cover object-[35%_center] opacity-70"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-[#001b2c]/90 via-[#001b2c]/40 to-[#001b2c]/30 lg:bg-gradient-to-l lg:from-[#001b2c]/80 lg:via-[#001b2c]/30 lg:to-[#001b2c]/10" />

      <div className="relative mx-auto flex min-h-screen w-full max-w-[80rem] flex-col justify-between gap-[2rem] px-[1.25rem] py-[1.5rem] sm:px-[2.5rem] sm:py-[2rem] lg:flex-row lg:items-center">
        <div className="flex flex-col justify-between gap-[1.5rem] lg:self-stretch">
          <p className="text-[1.25rem] font-bold sm:text-[1.5rem]">
            <span className="text-white">HARE KRISHNA</span>
            <span className="text-accent-yellow"> VIDYA</span>
          </p>
          <img
            src="/assets/HKM.png"
            alt="Hare Krishna Movement Hyderabad"
            className="hidden w-[7rem] rounded-[0.75rem] lg:block"
          />
        </div>

        <main className="w-full max-w-[26rem] self-center rounded-[40px] bg-[#edf2f7e6] p-[1.75rem] shadow-[0px_4px_24px_rgba(0,0,0,0.35)] backdrop-blur-md sm:p-[2.25rem] lg:self-auto">
          <div className="mb-[1.5rem]">
            <h1 className="font-urbanist text-[2rem] font-bold leading-tight text-neutral-foreground">
              {mode === 'login' ? 'Admin Login' : 'Forgot Password'}
            </h1>
            <p className="mt-[0.375rem] text-[0.9375rem] text-[#4a4a4a]">
              {mode === 'login'
                ? 'Sign in to manage blogs, jobs, kits and donations.'
                : 'Enter your admin email and we will send you a reset link.'}
            </p>
          </div>

          {mode === 'login' ? (
            <LoginForm switchToForgot={() => setMode('forgot')} />
          ) : (
            <ForgotPasswordForm switchToLogin={() => setMode('login')} />
          )}
        </main>
      </div>
    </div>
  );
};

export default AuthPage;
