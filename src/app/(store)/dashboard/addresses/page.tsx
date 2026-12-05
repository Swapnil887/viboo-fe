
"use client";

import { useEffect, useState } from "react";
import {
  MapPin,
  Plus,
  Pencil,
  Trash2,
  Home,
  Briefcase,
  X,
  Check,
  Loader2,
} from "lucide-react";

type Address = {
  id: string;
  userId: string;
  type: "SHIPPING" | "BILLING" | "BOTH";
  firstName: string;
  lastName: string | null;
  phone: string;
  addressLine1: string;
  addressLine2: string | null;
  landmark: string | null;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  isDefault: boolean;
  createdAt: string;
  updatedAt: string;
};

type AddressForm = {
  firstName: string;
  lastName: string;
  phone: string;
  addressLine1: string;
  addressLine2: string;
  landmark: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  type: "SHIPPING" | "BILLING" | "BOTH";
};

const API_URL = `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/storefront/addresses`;

const emptyAddress: AddressForm = {
  firstName: "",
  lastName: "",
  phone: "",
  addressLine1: "",
  addressLine2: "",
  landmark: "",
  city: "",
  state: "",
  postalCode: "",
  country: "India",
  type: "SHIPPING",
};

export default function AddressesPage() {
  const [addresses, setAddresses] = useState<Address[]>([]);

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [form, setForm] = useState<AddressForm>(emptyAddress);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [defaultLoadingId, setDefaultLoadingId] = useState<string | null>(null);

  const [error, setError] = useState("");
  const [pageError, setPageError] = useState("");

  // Common API response handler
  const handleResponse = async (res: Response) => {
    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.message || "Something went wrong");
    }

    return data;
  };

  // GET ALL ADDRESSES
  const fetchAddresses = async () => {
    try {
      setLoading(true);
      setPageError("");

      const res = await fetch(API_URL, {
        method: "GET",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
      });

      const result = await handleResponse(res);

      setAddresses(
        Array.isArray(result.data) ? result.data : []
      );
    } catch (err) {
      console.error("Fetch addresses error:", err);

      setPageError(
        err instanceof Error
          ? err.message
          : "Failed to fetch addresses"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAddresses();
  }, []);

  // HANDLE FORM INPUTS
  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    setForm((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));

    setError("");
  };

  // OPEN ADD FORM
  const openAddForm = () => {
    setEditingId(null);
    setForm({ ...emptyAddress });
    setError("");
    setShowForm(true);
  };

  // OPEN EDIT FORM
  const openEditForm = (address: Address) => {
    setEditingId(address.id);

    setForm({
      firstName: address.firstName,
      lastName: address.lastName || "",
      phone: address.phone,
      addressLine1: address.addressLine1,
      addressLine2: address.addressLine2 || "",
      landmark: address.landmark || "",
      city: address.city,
      state: address.state,
      postalCode: address.postalCode,
      country: address.country,
      type: address.type,
    });

    setError("");
    setShowForm(true);
  };

  // CREATE / UPDATE ADDRESS
  const handleSubmit = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    setError("");

    if (!/^[6-9]\d{9}$/.test(form.phone)) {
      setError("Please enter a valid 10-digit mobile number.");
      return;
    }

    if (!/^\d{6}$/.test(form.postalCode)) {
      setError("Please enter a valid 6-digit PIN code.");
      return;
    }

    try {
      setSaving(true);

      const payload = {
        ...form,
        lastName: form.lastName || null,
        addressLine2: form.addressLine2 || null,
        landmark: form.landmark || null,

        // Automatically make the first address default.
        ...(!editingId && {
          isDefault: addresses.length === 0,
        }),
      };

      const res = await fetch(
        editingId ? `${API_URL}/${editingId}` : API_URL,
        {
          method: editingId ? "PATCH" : "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        }
      );

      await handleResponse(res);

      setShowForm(false);
      setEditingId(null);
      setForm({ ...emptyAddress });

      await fetchAddresses();
    } catch (err) {
      console.error("Save address error:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Failed to save address"
      );
    } finally {
      setSaving(false);
    }
  };

  // DELETE ADDRESS
  const deleteAddress = async (id: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this address?"
    );

    if (!confirmed) return;

    try {
      setDeletingId(id);

      const res = await fetch(`${API_URL}/${id}`, {
        method: "DELETE",
        credentials: "include",
      });

      await handleResponse(res);

      await fetchAddresses();
    } catch (err) {
      console.error("Delete address error:", err);

      alert(
        err instanceof Error
          ? err.message
          : "Failed to delete address"
      );
    } finally {
      setDeletingId(null);
    }
  };

  // SET DEFAULT ADDRESS
  const setDefaultAddress = async (id: string) => {
    try {
      setDefaultLoadingId(id);

      const res = await fetch(`${API_URL}/${id}`, {
        method: "PATCH",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          isDefault: true,
        }),
      });

      await handleResponse(res);

      await fetchAddresses();
    } catch (err) {
      console.error("Set default address error:", err);

      alert(
        err instanceof Error
          ? err.message
          : "Failed to update default address"
      );
    } finally {
      setDefaultLoadingId(null);
    }
  };

  const inputClass =
    "w-full rounded-lg border border-gray-200 px-4 py-3 text-sm outline-none focus:border-pink-500 focus:ring-2 focus:ring-pink-100";

  return (
    <div className="space-y-7">

      {/* HEADING */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            My Addresses
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Manage your saved delivery addresses.
          </p>
        </div>

        <button
          onClick={openAddForm}
          className="flex items-center gap-2 rounded-lg bg-pink-600 px-4 py-3 text-sm font-semibold text-white hover:bg-pink-700"
        >
          <Plus size={18} />
          Add Address
        </button>
      </div>

      {/* ADDRESS LIST */}

      {loading ? (
        <div className="flex justify-center rounded-xl border bg-white py-16">
          <Loader2
            className="animate-spin text-pink-600"
            size={30}
          />
        </div>
      ) : pageError ? (
        <div className="rounded-xl border bg-white py-12 text-center">
          <p className="text-sm text-red-600">{pageError}</p>

          <button
            onClick={fetchAddresses}
            className="mt-4 rounded-lg bg-pink-600 px-5 py-2.5 text-sm font-semibold text-white"
          >
            Try Again
          </button>
        </div>
      ) : addresses.length > 0 ? (

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">

          {addresses.map((address) => (
            <div
              key={address.id}
              className={`rounded-xl border bg-white p-5 ${
                address.isDefault
                  ? "border-pink-300"
                  : "border-gray-200"
              }`}
            >

              <div className="flex items-center justify-between">

                <div className="flex items-center gap-2">
                  {address.type === "SHIPPING" ? (
                    <Home size={19} className="text-pink-600" />
                  ) : (
                    <Briefcase size={19} className="text-pink-600" />
                  )}

                  <span className="font-semibold text-gray-900">
                    {address.type}
                  </span>
                </div>

                {address.isDefault && (
                  <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-medium text-green-700">
                    Default
                  </span>
                )}

              </div>

              <div className="mt-5 space-y-2">

                <p className="font-semibold text-gray-900">
                  {address.firstName} {address.lastName}
                </p>

                <p className="text-sm text-gray-600">
                  {address.addressLine1}
                </p>

                {address.addressLine2 && (
                  <p className="text-sm text-gray-600">
                    {address.addressLine2}
                  </p>
                )}

                {address.landmark && (
                  <p className="text-sm text-gray-600">
                    Landmark: {address.landmark}
                  </p>
                )}

                <p className="text-sm text-gray-600">
                  {address.city}, {address.state} - {address.postalCode}
                </p>

                <p className="text-sm text-gray-600">
                  {address.country}
                </p>

                <p className="text-sm text-gray-600">
                  Phone: {address.phone}
                </p>

              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t pt-4">

                {!address.isDefault ? (
                  <button
                    onClick={() => setDefaultAddress(address.id)}
                    disabled={defaultLoadingId !== null}
                    className="text-xs font-semibold text-pink-600 hover:text-pink-700 disabled:opacity-50"
                  >
                    {defaultLoadingId === address.id
                      ? "Updating..."
                      : "Set as Default"}
                  </button>
                ) : (
                  <span className="text-xs text-gray-400">
                    Default address
                  </span>
                )}

                <div className="flex items-center gap-4">

                  <button
                    onClick={() => openEditForm(address)}
                    className="flex items-center gap-1 text-sm font-medium text-gray-600 hover:text-pink-600"
                  >
                    <Pencil size={15} />
                    Edit
                  </button>

                  <button
                    onClick={() => deleteAddress(address.id)}
                    disabled={deletingId !== null}
                    className="flex items-center gap-1 text-sm font-medium text-red-500 hover:text-red-600 disabled:opacity-50"
                  >
                    {deletingId === address.id ? (
                      <Loader2 size={15} className="animate-spin" />
                    ) : (
                      <Trash2 size={15} />
                    )}
                    Delete
                  </button>

                </div>

              </div>

            </div>
          ))}

        </div>

      ) : (

        <div className="rounded-xl border bg-white py-16 text-center">
          <MapPin size={40} className="mx-auto text-gray-300" />

          <h3 className="mt-4 font-semibold text-gray-800">
            No saved addresses
          </h3>

          <p className="mt-1 text-sm text-gray-500">
            Add an address for faster checkout.
          </p>

          <button
            onClick={openAddForm}
            className="mt-5 rounded-lg bg-pink-600 px-5 py-2.5 text-sm font-semibold text-white"
          >
            Add Your First Address
          </button>
        </div>
      )}

      {/* ADD / EDIT MODAL */}

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">

          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white">

            <div className="sticky top-0 flex items-center justify-between border-b bg-white p-5">

              <div>
                <h2 className="text-lg font-bold text-gray-900">
                  {editingId ? "Edit Address" : "Add New Address"}
                </h2>

                <p className="mt-1 text-xs text-gray-500">
                  Enter your delivery details.
                </p>
              </div>

              <button
                onClick={() => setShowForm(false)}
                disabled={saving}
                className="rounded-full p-2 hover:bg-gray-100"
              >
                <X size={20} />
              </button>

            </div>

            <form onSubmit={handleSubmit} className="space-y-5 p-5">

              {/* NAME */}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                <div>
                  <label className="mb-2 block text-sm font-medium">
                    First Name
                  </label>

                  <input
                    name="firstName"
                    value={form.firstName}
                    onChange={handleChange}
                    required
                    className={inputClass}
                    placeholder="First name"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium">
                    Last Name
                  </label>

                  <input
                    name="lastName"
                    value={form.lastName}
                    onChange={handleChange}
                    className={inputClass}
                    placeholder="Last name"
                  />
                </div>

              </div>

              {/* PHONE */}

              <div>
                <label className="mb-2 block text-sm font-medium">
                  Mobile Number
                </label>

                <input
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                  required
                  maxLength={10}
                  inputMode="numeric"
                  className={inputClass}
                  placeholder="10-digit mobile number"
                />
              </div>

              {/* ADDRESS */}

              <div>
                <label className="mb-2 block text-sm font-medium">
                  Address Line 1
                </label>

                <input
                  name="addressLine1"
                  value={form.addressLine1}
                  onChange={handleChange}
                  required
                  className={inputClass}
                  placeholder="House no., Building, Street"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium">
                  Address Line 2 (Optional)
                </label>

                <input
                  name="addressLine2"
                  value={form.addressLine2}
                  onChange={handleChange}
                  className={inputClass}
                  placeholder="Area, Scheme, etc."
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium">
                  Landmark (Optional)
                </label>

                <input
                  name="landmark"
                  value={form.landmark}
                  onChange={handleChange}
                  className={inputClass}
                  placeholder="Nearby landmark"
                />
              </div>

              {/* CITY / STATE / PINCODE */}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">

                <div>
                  <label className="mb-2 block text-sm font-medium">
                    City
                  </label>

                  <input
                    name="city"
                    value={form.city}
                    onChange={handleChange}
                    required
                    className={inputClass}
                    placeholder="City"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium">
                    State
                  </label>

                  <input
                    name="state"
                    value={form.state}
                    onChange={handleChange}
                    required
                    className={inputClass}
                    placeholder="State"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium">
                    PIN Code
                  </label>

                  <input
                    name="postalCode"
                    value={form.postalCode}
                    onChange={handleChange}
                    required
                    maxLength={6}
                    inputMode="numeric"
                    className={inputClass}
                    placeholder="6-digit PIN"
                  />
                </div>

              </div>

              {/* COUNTRY / TYPE */}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                <div>
                  <label className="mb-2 block text-sm font-medium">
                    Country
                  </label>

                  <input
                    name="country"
                    value={form.country}
                    onChange={handleChange}
                    required
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium">
                    Address Type
                  </label>

                  <select
                    name="type"
                    value={form.type}
                    onChange={handleChange}
                    className={inputClass}
                  >
                    <option value="SHIPPING">Shipping</option>
                    <option value="BILLING">Billing</option>
                    <option value="BOTH">Both</option>
                  </select>
                </div>

              </div>

              {/* ERROR */}

              {error && (
                <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
                  {error}
                </p>
              )}

              {/* ACTIONS */}

              <div className="flex justify-end gap-3 border-t pt-5">

                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  disabled={saving}
                  className="rounded-lg border px-5 py-2.5 text-sm font-medium text-gray-600 hover:bg-gray-50 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="flex items-center gap-2 rounded-lg bg-pink-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-pink-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving ? (
                    <Loader2 size={17} className="animate-spin" />
                  ) : (
                    <Check size={17} />
                  )}

                  {saving
                    ? "Saving..."
                    : editingId
                    ? "Update Address"
                    : "Save Address"}
                </button>

              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
}
