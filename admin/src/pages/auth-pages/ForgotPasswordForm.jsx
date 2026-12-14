import axios from "axios";
import { useState } from "react";
import toast from "react-hot-toast";
import axiosInstance from "../../api/axiosInstance";

const ForgotPasswordForm = ({ switchToLogin }) => {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleRequestReset = async (e) => {
    e.preventDefault();
    toast.loading('Sending Mail');
    try {
      await axiosInstance.post("/forgot-password", { email });
      setTimeout(() => {
        toast.dismiss();
        toast.success('Mail Sent');
        setSubmitted(true);      
      }, 1000);
    } catch (err) {      
      setTimeout(() => {
        toast.dismiss();
        toast.error(err.response?.data?.message || 'Error sending reset link');
      }, 1000);
    }
  };

  return submitted ? (
    <div role="status" className="rounded-[24px] bg-white p-[1.25rem] text-center text-[0.9375rem] text-neutral-foreground">
      A password reset link has been sent to your email.
      <div className="mt-[1rem]">
        <button
          className="rounded-full px-[0.5rem] py-[0.25rem] text-[0.875rem] font-semibold text-primary-blue underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-background"
          onClick={switchToLogin}
        >
          Back to Login
        </button>
      </div>
    </div>
  ) : (
    <form onSubmit={handleRequestReset} className="space-y-[1rem]">
      <div>
        <label htmlFor="forgot-email" className="block text-[0.875rem] font-medium text-[#3a3a3a]">Email</label>
        <input
          id="forgot-email"
          type="email"
          autoComplete="email"
          value={email}
          required
          onChange={(e) => setEmail(e.target.value)}
          className="w-full mt-[0.375rem] h-[2.875rem] px-[1rem] rounded-full border border-[#D9DEE4] bg-white text-[0.9375rem] text-neutral-foreground focus-visible:outline-none focus-visible:border-primary-background focus-visible:ring-2 focus-visible:ring-primary-background/25"
        />
      </div>

      <button
        type="submit"
        className="w-full h-[3rem] mt-[0.5rem] rounded-full bg-secondary-deep text-[0.9375rem] font-semibold text-white hover:brightness-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-background focus-visible:ring-offset-2"
      >
        Send Reset Link
      </button>

      <div className="text-center">
        <button
          type="button"
          onClick={switchToLogin}
          className="rounded-full px-[0.5rem] py-[0.25rem] text-[0.875rem] font-semibold text-primary-blue underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-background"
        >
          Back to Login
        </button>
      </div>
    </form>
  );
};


export default ForgotPasswordForm