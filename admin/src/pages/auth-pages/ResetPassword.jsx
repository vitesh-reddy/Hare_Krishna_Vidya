import axios from 'axios';
import React, { useState } from 'react';
import toast from 'react-hot-toast';
import { useLocation, useNavigate } from 'react-router-dom';
import axiosInstance from '../../api/axiosInstance';

const ResetPassword = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const searchParams = new URLSearchParams(location.search);
  const token = searchParams.get('token');

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleReset = async (e) => {
    e.preventDefault();

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }    

    try {
      const res = await axiosInstance.post('/reset-password', { token, newPassword });
      toast.loading('Password reset successfully. Redirecting to login');
      setTimeout(() => { 
        toast.dismiss();
        navigate('/login')
      }, 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to reset password');
    }
  };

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
              Reset Password
            </h1>
            <p className="mt-[0.375rem] text-[0.9375rem] text-[#4a4a4a]">Choose a new password for your admin account.</p>
          </div>

        {message ? (
          <div role="status" className="rounded-[24px] bg-white p-[1.25rem] text-center text-[#1F6B43]">{message}</div>
        ) : (
          <form onSubmit={handleReset} className="space-y-[1rem]">
            <div>
              <label htmlFor="reset-new-password" className="block text-[0.875rem] font-medium text-[#3a3a3a]">New Password</label>
              <input
                id="reset-new-password"
                type="password"
                autoComplete="new-password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
                className="w-full mt-[0.375rem] h-[2.875rem] px-[1rem] rounded-full border border-[#D9DEE4] bg-white text-[0.9375rem] text-neutral-foreground focus-visible:outline-none focus-visible:border-primary-background focus-visible:ring-2 focus-visible:ring-primary-background/25"
              />
            </div>

            <div>
              <label htmlFor="reset-confirm-password" className="block text-[0.875rem] font-medium text-[#3a3a3a]">Confirm Password</label>
              <input
                id="reset-confirm-password"
                type="password"
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                className="w-full mt-[0.375rem] h-[2.875rem] px-[1rem] rounded-full border border-[#D9DEE4] bg-white text-[0.9375rem] text-neutral-foreground focus-visible:outline-none focus-visible:border-primary-background focus-visible:ring-2 focus-visible:ring-primary-background/25"
              />
            </div>

            {error && <p role="alert" className="rounded-[0.875rem] bg-[#FEE4E2] px-[1rem] py-[0.625rem] text-[0.875rem] text-[#B42318]">{error}</p>}

            <button
              type="submit"
              className="w-full h-[3rem] mt-[0.5rem] rounded-full bg-secondary-deep text-[0.9375rem] font-semibold text-white hover:brightness-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-background focus-visible:ring-offset-2"
            >
              Reset Password
            </button>
          </form>
        )}
        </main>
      </div>
    </div>
  );
};

export default ResetPassword;
