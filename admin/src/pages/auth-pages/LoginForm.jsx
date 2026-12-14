import axios from "axios";
import { useState } from "react";
import toast from "react-hot-toast";
import { useAdminAuth } from "../../contexts/AdminAuthContext";
import axiosInstance from "../../api/axiosInstance";

const LoginForm = ({ switchToForgot }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const {login} = useAdminAuth();



  const handleLogin = async (e) => {
    e.preventDefault();

    try {
      const res = await axiosInstance.post('/login', { email, password });
      toast.success('Login Success');
      login();
      window.location.href = '/';
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    }
  };

  return (
    <form onSubmit={handleLogin} className="space-y-[1rem]">
      <div>
        <label htmlFor="login-email" className="block text-[0.875rem] font-medium text-[#3a3a3a]">Email</label>
        <input
          id="login-email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          className="w-full mt-[0.375rem] h-[2.875rem] px-[1rem] rounded-full border border-[#D9DEE4] bg-white text-[0.9375rem] text-neutral-foreground focus-visible:outline-none focus-visible:border-primary-background focus-visible:ring-2 focus-visible:ring-primary-background/25"
        />
      </div>

      <div>
        <label htmlFor="login-password" className="block text-[0.875rem] font-medium text-[#3a3a3a]">Password</label>
        <input
          id="login-password"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          className="w-full mt-[0.375rem] h-[2.875rem] px-[1rem] rounded-full border border-[#D9DEE4] bg-white text-[0.9375rem] text-neutral-foreground focus-visible:outline-none focus-visible:border-primary-background focus-visible:ring-2 focus-visible:ring-primary-background/25"
        />
      </div>

      <button
        type="submit"
        className="w-full h-[3rem] mt-[0.5rem] rounded-full bg-secondary-deep text-[0.9375rem] font-semibold text-white hover:brightness-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-background focus-visible:ring-offset-2"
      >
        Log In
      </button>

      <div className="text-center mt-[0.5rem]">
        <button
          type="button"
          onClick={switchToForgot}
          className="rounded-full px-[0.5rem] py-[0.25rem] text-[0.875rem] font-semibold text-primary-blue underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-background"
        >
          Forgot Password?
        </button>
      </div>
    </form>
  );
};

export default LoginForm;