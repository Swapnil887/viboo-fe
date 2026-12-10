
"use client";

import { useEffect, useState } from "react";
import {
  UserRound,
  Mail,
  Phone,
  Save,
  Loader2,
  CheckCircle,
  XCircle,
  LogOut,
  LogIn,
} from "lucide-react";

interface Profile {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  role: string;
  isEmailVerified: boolean;
  isGoogleVerified: boolean;
  isActive: boolean;
  createdAt: string;
}

export default function ProfilePage() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  // Fetch logged-in user's profile
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setLoading(true);
        setError("");

        const res = await fetch(
          `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/users/me`,
          {
            method: "GET",
            credentials: "include",
            headers: {
              "Content-Type": "application/json",
            },
          }
        );

        if (res.status === 401) {
          setProfile(null);
          return;
        }

        const data = await res.json();

        if (!res.ok) {
          throw new Error(data.message || "Failed to fetch profile");
        }

        if (!data.data) {
          throw new Error("Invalid profile response");
        }

        setProfile(data.data);
      } catch (err) {
        console.error("Profile fetch failed:", err);
        setError(
          err instanceof Error ? err.message : "Something went wrong"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  // Logout
  const handleLogout = async () => {
    try {
      setLoggingOut(true);
      setError("");

      const res = await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "include",
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Logout failed");
      }

      window.location.href = "/login";
    } catch (err) {
      console.error("Logout failed:", err);
      setError(
        err instanceof Error ? err.message : "Logout failed"
      );
      setLoggingOut(false);
    }
  };

  // Input changes
  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    if (!profile) return;

    setProfile({
      ...profile,
      [e.target.name]: e.target.value,
    });

    setSuccess(false);
    setError("");
  };

  // Update profile
  const handleSubmit = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    if (!profile) return;

    try {
      setSaving(true);
      setSuccess(false);
      setError("");

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/users/me`,
        {
          method: "PATCH",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            firstName: profile.firstName,
            lastName: profile.lastName,
            email: profile.email,
            phone: profile.phone,
          }),
        }
      );

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Profile update failed");
      }

      if (data.data) {
        setProfile(data.data);
      }

      setSuccess(true);
    } catch (err) {
      console.error("Profile update failed:", err);
      setError(
        err instanceof Error ? err.message : "Something went wrong"
      );
    } finally {
      setSaving(false);
    }
  };

  const inputClass =
    "w-full rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-pink-500 focus:ring-2 focus:ring-pink-100";

  // Loading state
  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <Loader2 className="animate-spin text-pink-600" size={32} />
      </div>
    );
  }

  // Not logged in
  if (!profile) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="w-full max-w-md rounded-2xl border bg-white p-8 text-center shadow-sm">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-pink-100">
            <UserRound size={30} className="text-pink-600" />
          </div>

          <h2 className="mt-5 text-xl font-bold text-gray-900">
            {error ? "Unable to load your profile" : "Login Required"}
          </h2>

          <p className="mt-2 text-sm text-gray-500">
            {error ||
              "Please login to view and manage your profile."}
          </p>

          {error ? (
            <button
              onClick={() => window.location.reload()}
              className="mt-6 rounded-lg bg-pink-600 px-6 py-3 text-sm font-semibold text-white hover:bg-pink-700"
            >
              Try Again
            </button>
          ) : (
            <button
              onClick={() => (window.location.href = "/login")}
              className="mt-6 inline-flex items-center gap-2 rounded-lg bg-pink-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-pink-700"
            >
              <LogIn size={17} />
              Login
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-7">

      {/* Heading */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            My Profile
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Manage your personal information and account details.
          </p>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          disabled={loggingOut}
          className="inline-flex items-center gap-2 rounded-lg border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loggingOut ? (
            <>
              <Loader2 size={17} className="animate-spin" />
              Logging out...
            </>
          ) : (
            <>
              <LogOut size={17} />
              Logout
            </>
          )}
        </button>
      </div>

      {/* Logout Error */}
      {error && (
        <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
          {error}
        </p>
      )}

      {/* Profile Card */}
      <div className="rounded-xl border bg-white p-6">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-pink-100 text-3xl font-bold text-pink-600">
            {profile.firstName?.charAt(0).toUpperCase() || "U"}
          </div>

          <div>
            <h2 className="text-lg font-semibold text-gray-900">
              {profile.firstName} {profile.lastName}
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              {profile.email}
            </p>

            <span
              className={`mt-2 inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-medium ${
                profile.isActive
                  ? "bg-green-50 text-green-700"
                  : "bg-red-50 text-red-700"
              }`}
            >
              {profile.isActive ? (
                <CheckCircle size={13} />
              ) : (
                <XCircle size={13} />
              )}
              {profile.isActive ? "Active Account" : "Inactive Account"}
            </span>
          </div>
        </div>
      </div>

      {/* Account Verification */}
      <div className="rounded-xl border bg-white p-5 sm:p-6">
        <h2 className="font-semibold text-gray-900">
          Account Verification
        </h2>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="flex items-center justify-between rounded-lg bg-gray-50 p-4">
            <div className="flex items-center gap-3">
              <Mail size={19} className="text-gray-500" />
              <span className="text-sm text-gray-700">
                Email Verification
              </span>
            </div>

            <span
              className={`text-xs font-semibold ${
                profile.isEmailVerified
                  ? "text-green-600"
                  : "text-orange-500"
              }`}
            >
              {profile.isEmailVerified ? "Verified" : "Not Verified"}
            </span>
          </div>

          <div className="flex items-center justify-between rounded-lg bg-gray-50 p-4">
            <div className="flex items-center gap-3">
              <UserRound size={19} className="text-gray-500" />
              <span className="text-sm text-gray-700">
                Google Verification
              </span>
            </div>

            <span
              className={`text-xs font-semibold ${
                profile.isGoogleVerified
                  ? "text-green-600"
                  : "text-orange-500"
              }`}
            >
              {profile.isGoogleVerified ? "Verified" : "Not Verified"}
            </span>
          </div>
        </div>
      </div>

      {/* Profile Form */}
      <form
        onSubmit={handleSubmit}
        className="rounded-xl border bg-white"
      >
        <div className="border-b p-5 sm:p-6">
          <h2 className="font-semibold text-gray-900">
            Personal Information
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Update your personal details below.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 p-5 sm:grid-cols-2 sm:p-6">

          {/* First Name */}
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              First Name
            </label>

            <div className="relative">
              <UserRound
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                type="text"
                name="firstName"
                value={profile.firstName}
                onChange={handleChange}
                required
                className={`${inputClass} pl-10`}
                placeholder="Enter first name"
              />
            </div>
          </div>

          {/* Last Name */}
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Last Name
            </label>

            <div className="relative">
              <UserRound
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                type="text"
                name="lastName"
                value={profile.lastName}
                onChange={handleChange}
                required
                className={`${inputClass} pl-10`}
                placeholder="Enter last name"
              />
            </div>
          </div>

          {/* Email */}
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Email Address
            </label>

            <div className="relative">
              <Mail
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                type="email"
                name="email"
                value={profile.email}
                onChange={handleChange}
                required
                className={`${inputClass} pl-10`}
                placeholder="Enter email address"
              />
            </div>
          </div>

          {/* Phone */}
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Phone Number
            </label>

            <div className="relative">
              <Phone
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                type="tel"
                name="phone"
                value={profile.phone || ""}
                onChange={handleChange}
                maxLength={10}
                className={`${inputClass} pl-10`}
                placeholder="Enter phone number"
              />
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t p-5 sm:px-6">
          <div>
            {success && (
              <p className="flex items-center gap-2 text-sm font-medium text-green-600">
                <CheckCircle size={16} />
                Profile updated successfully!
              </p>
            )}

            {error && (
              <p className="text-sm font-medium text-red-500">
                {error}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={saving || loggingOut}
            className="flex items-center gap-2 rounded-lg bg-pink-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-pink-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving ? (
              <>
                <Loader2 size={17} className="animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save size={17} />
                Save Changes
              </>
            )}
          </button>
        </div>
      </form>

      {/* Account Information */}
      <div className="rounded-xl border bg-white p-5 sm:p-6">
        <h2 className="font-semibold text-gray-900">
          Account Information
        </h2>

        <div className="mt-4 space-y-3 text-sm">
          <div className="flex justify-between gap-3">
            <span className="text-gray-500">Account Role</span>
            <span className="font-medium text-gray-800">
              {profile.role}
            </span>
          </div>

          <div className="flex justify-between gap-3">
            <span className="text-gray-500">Member Since</span>
            <span className="font-medium text-gray-800">
              {new Date(profile.createdAt).toLocaleDateString("en-IN", {
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </span>
          </div>

          <div className="flex justify-between gap-3">
            <span className="text-gray-500">Customer ID</span>
            <span className="font-medium text-gray-800">
              {profile.id.slice(0, 8)}...
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
