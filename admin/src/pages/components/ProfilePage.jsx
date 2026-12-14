import React, { useEffect, useState } from "react";
import { Edit, Save, X } from "lucide-react";
import axios from "axios";
import { useAdminAuth } from "../../contexts/AdminAuthContext";
import toast from "react-hot-toast";
import axiosInstance from "../../api/axiosInstance";

const ProfilePage = () => {
  const { adminInfo, setAdminInfo, setShowLogoutDialog } = useAdminAuth();
  const [adminData, setAdminData] = useState({ name: "", email: "" });
  const [editMode, setEditMode] = useState(false);

  const [formState, setFormState] = useState({
    name: "",
    email: "",
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [errors, setErrors] = useState({
    passwordMismatch: "",
    incorrectPassword: "",
    serverError: "",
  });

  useEffect(() => {
    if (adminInfo) {
      setAdminData(adminInfo);
      setFormState((prev) => ({
        ...prev,
        name: adminInfo.name,
        email: adminInfo.email,
      }));
    }
  }, [adminInfo]);

  const handleInputChange = (e) => {
    setFormState({ ...formState, [e.target.name]: e.target.value });
    setErrors({ passwordMismatch: "", incorrectPassword: "", serverError: "" });
  };

  const handleCancel = () => {
    setEditMode(false);
    setFormState({
      name: adminData.name,
      email: adminData.email,
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    });
    setErrors({ passwordMismatch: "", incorrectPassword: "", serverError: "" });
  };

  const handleSave = async () => {
    if (!formState.currentPassword) {
      setErrors((prev) => ({ ...prev, incorrectPassword: "Current password is required" }));
      return;
    }

    if ((formState.newPassword || formState.confirmPassword) && formState.newPassword !== formState.confirmPassword) {
      setErrors((prev) => ({ ...prev, passwordMismatch: "New passwords do not match" }));
      return;
    }

    try {
      const res = await axiosInstance.patch("/update-profile",{
        name: formState.name,
        email: formState.email,
        currentPassword: formState.currentPassword,
        newPassword: formState.newPassword || undefined,
      });

      setAdminData({ name: res.data.name, email: res.data.email });
      setAdminInfo({ name: res.data.name, email: res.data.email });

      handleCancel()

      toast.success("Profile updated");
      
    } catch (err) {
      const msg = err?.response?.data?.message || "Something went wrong";
      if (msg.includes("Incorrect")) {
        setErrors((prev) => ({ ...prev, incorrectPassword: msg }));
      } else {
        setErrors((prev) => ({ ...prev, serverError: msg }));
      }
    }
  };

  return (
    <div className="grid w-full grid-cols-1 gap-[1.5rem] lg:grid-cols-[18rem_1fr]">
      <aside className="flex items-center gap-[1rem] self-start rounded-[24px] bg-white p-[1.5rem] shadow-custom-mission-vision lg:flex-col lg:items-start">
        <div className="flex h-[4rem] w-[4rem] shrink-0 items-center justify-center rounded-full bg-primary-background font-urbanist text-[1.75rem] font-bold text-white">
          {(adminData.name || "").charAt(0).toUpperCase()}
        </div>
        <div className="min-w-0">
          <p className="truncate font-urbanist text-[1.25rem] font-bold text-neutral-foreground">{adminData.name}</p>
          <p className="truncate text-[0.875rem] text-muted">{adminData.email}</p>
        </div>
      </aside>

      <div className="w-full rounded-[24px] bg-white p-[1.5rem] shadow-custom-mission-vision sm:p-[2rem]">
        <div className="mb-[1.5rem] flex flex-wrap items-center justify-between gap-[1rem]">
          <div>
            <h2 className="font-urbanist text-[1.5rem] font-bold text-neutral-foreground">Admin Profile</h2>
            <p className="mt-[0.25rem] text-[0.9375rem] text-muted">Manage your account details securely</p>
          </div>
          {!editMode && (
            <button
              onClick={() => setEditMode(true)}
              className="flex h-[2.5rem] items-center gap-[0.5rem] rounded-full bg-secondary-deep px-[1.25rem] text-[0.875rem] font-semibold text-white hover:brightness-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-background focus-visible:ring-offset-2"
            >
              <Edit className="w-[1rem] h-[1rem]" />
              Edit Profile
            </button>
          )}
        </div>
        {errors.serverError && <p role="alert" className="mb-[1rem] rounded-[0.875rem] bg-[#FEE4E2] px-[1rem] py-[0.625rem] text-[0.875rem] text-[#B42318]">{errors.serverError}</p>}

        <form className="grid grid-cols-1 gap-[1.25rem] md:grid-cols-2">
          <div className="col-span-1">
            <label htmlFor="profile-name" className="block text-[0.875rem] font-medium text-[#3a3a3a] mb-[0.5rem]">Name</label>
            <input
              id="profile-name"
              type="text"
              name="name"
              autoComplete="name"
              value={formState.name}
              onChange={handleInputChange}
              disabled={!editMode}
              className="w-full h-[2.75rem] px-[0.875rem] text-[0.9375rem] text-neutral-foreground border border-[#E4DED5] rounded-[0.875rem] bg-white focus-visible:outline-none focus-visible:border-primary-background focus-visible:ring-2 focus-visible:ring-primary-background/25 disabled:bg-[#F6F3EE] disabled:text-[#5f5f5f] disabled:cursor-not-allowed"
            />
          </div>

          <div className="col-span-1">
            <label htmlFor="profile-email" className="block text-[0.875rem] font-medium text-[#3a3a3a] mb-[0.5rem]">Email</label>
            <input
              id="profile-email"
              type="email"
              name="email"
              autoComplete="email"
              value={formState.email}
              onChange={handleInputChange}
              disabled={!editMode}
              className="w-full h-[2.75rem] px-[0.875rem] text-[0.9375rem] text-neutral-foreground border border-[#E4DED5] rounded-[0.875rem] bg-white focus-visible:outline-none focus-visible:border-primary-background focus-visible:ring-2 focus-visible:ring-primary-background/25 disabled:bg-[#F6F3EE] disabled:text-[#5f5f5f] disabled:cursor-not-allowed"
            />
          </div>

          {editMode && (
            <>
              <div className="col-span-1 md:col-span-2 border-t border-[#F1ECE4] pt-[1.25rem]">
                <p className="text-[0.875rem] text-muted">Enter your current password to save any change. Fill in a new password only if you want to change it.</p>
              </div>

              <div className="col-span-1">
                <label htmlFor="profile-current-password" className="block text-[0.875rem] font-medium text-[#3a3a3a] mb-[0.5rem]">Current Password</label>
                <input
                  id="profile-current-password"
                  type="password"
                  name="currentPassword"
                  autoComplete="current-password"
                  value={formState.currentPassword}
                  onChange={handleInputChange}
                  aria-invalid={!!errors.incorrectPassword}
                  aria-describedby={errors.incorrectPassword ? "profile-current-password-error" : undefined}
                  className="w-full h-[2.75rem] px-[0.875rem] text-[0.9375rem] text-neutral-foreground border border-[#E4DED5] rounded-[0.875rem] bg-white focus-visible:outline-none focus-visible:border-primary-background focus-visible:ring-2 focus-visible:ring-primary-background/25 disabled:bg-[#F6F3EE] disabled:text-[#5f5f5f] disabled:cursor-not-allowed"
                />
                {errors.incorrectPassword && (
                  <p id="profile-current-password-error" className="text-[0.8125rem] text-[#B42318] mt-[0.375rem]">{errors.incorrectPassword}</p>
                )}
              </div>

              <div className="hidden md:block" />

              <div className="col-span-1">
                <label htmlFor="profile-new-password" className="block text-[0.875rem] font-medium text-[#3a3a3a] mb-[0.5rem]">New Password</label>
                <input
                  id="profile-new-password"
                  type="password"
                  name="newPassword"
                  autoComplete="new-password"
                  value={formState.newPassword}
                  onChange={handleInputChange}
                  className="w-full h-[2.75rem] px-[0.875rem] text-[0.9375rem] text-neutral-foreground border border-[#E4DED5] rounded-[0.875rem] bg-white focus-visible:outline-none focus-visible:border-primary-background focus-visible:ring-2 focus-visible:ring-primary-background/25 disabled:bg-[#F6F3EE] disabled:text-[#5f5f5f] disabled:cursor-not-allowed"
                />
              </div>

              <div className="col-span-1">
                <label htmlFor="profile-confirm-password" className="block text-[0.875rem] font-medium text-[#3a3a3a] mb-[0.5rem]">Confirm New Password</label>
                <input
                  id="profile-confirm-password"
                  type="password"
                  name="confirmPassword"
                  autoComplete="new-password"
                  value={formState.confirmPassword}
                  onChange={handleInputChange}
                  aria-invalid={!!errors.passwordMismatch}
                  aria-describedby={errors.passwordMismatch ? "profile-confirm-password-error" : undefined}
                  className="w-full h-[2.75rem] px-[0.875rem] text-[0.9375rem] text-neutral-foreground border border-[#E4DED5] rounded-[0.875rem] bg-white focus-visible:outline-none focus-visible:border-primary-background focus-visible:ring-2 focus-visible:ring-primary-background/25 disabled:bg-[#F6F3EE] disabled:text-[#5f5f5f] disabled:cursor-not-allowed"
                />
                {errors.passwordMismatch && (
                  <p id="profile-confirm-password-error" className="text-[0.8125rem] text-[#B42318] mt-[0.375rem]">{errors.passwordMismatch}</p>
                )}
              </div>
            </>
          )}
        </form>

        {editMode && (
          <div className="flex justify-end gap-[0.5rem] mt-[2rem]">
            <button
              type="button"
              onClick={handleCancel}
              className="flex h-[2.5rem] items-center gap-[0.5rem] rounded-full border border-[#E4DED5] bg-white px-[1.25rem] text-[0.875rem] font-semibold text-primary-blue hover:bg-cream focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-background focus-visible:ring-offset-2"
            >
              <X className="w-[1rem] h-[1rem]" />
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="flex h-[2.5rem] items-center gap-[0.5rem] rounded-full bg-secondary-deep px-[1.25rem] text-[0.875rem] font-semibold text-white hover:brightness-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-background focus-visible:ring-offset-2"
            >
              <Save className="w-[1rem] h-[1rem]" />
              Save Changes
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProfilePage;
