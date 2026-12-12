import { useState } from "react";
import { apiRequest } from "../api";
import { useAuth } from "../auth";
import Navbar from "../components/Navbar";
import { KeyIcon } from "../components/icons";

const fields = [
  { name: "password", label: "Current password", placeholder: "Enter current password" },
  { name: "newPassword", label: "New password", placeholder: "Enter new password" },
  { name: "confirm", label: "Confirm new password", placeholder: "Re-enter new password" },
];

export default function ChangePassword() {
  const { token, updateToken } = useAuth();
  const [form, setForm] = useState({ password: "", newPassword: "", confirm: "" });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    if (!form.password || !form.newPassword || !form.confirm) {
      setError("Please fill in all three fields.");
      return;
    }
    if (form.newPassword !== form.confirm) {
      setError("New password and confirmation do not match.");
      return;
    }
    if (form.newPassword.length < 8) {
      setError("New password must be at least 8 characters.");
      return;
    }
    setBusy(true);
    setError("");
    setSuccess("");
    try {
      const data = await apiRequest("/users/change-password", {
        method: "PATCH",
        token,
        body: { password: form.password, newPassword: form.newPassword },
      });
      if (data?.data?.token) {
        updateToken(data.data.token);
      }
      setForm({ password: "", newPassword: "", confirm: "" });
      setSuccess("Your password has been updated.");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="mx-auto max-w-2xl px-4 py-8">
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#eef3ff] text-[#1877f2]">
              <KeyIcon size={20} />
            </span>
            <div>
              <h1 className="text-2xl font-black text-slate-900">Change Password</h1>
              <p className="text-sm font-medium text-slate-500">
                Keep your account secure by using a strong password.
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {fields.map((field) => (
              <label key={field.name} className="block">
                <span className="mb-1.5 block text-sm font-bold text-slate-700">{field.label}</span>
                <input
                  type="password"
                  value={form[field.name]}
                  onChange={(event) => setForm({ ...form, [field.name]: event.target.value })}
                  placeholder={field.placeholder}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-800 outline-none transition focus:border-[#1877f2] focus:bg-white"
                />
                {field.name === "newPassword" ? (
                  <span className="mt-1 block text-xs text-slate-500">
                    At least 8 characters with uppercase, lowercase, number, and special character.
                  </span>
                ) : null}
              </label>
            ))}

            {error ? <p className="text-sm font-semibold text-rose-600">{error}</p> : null}
            {success ? <p className="text-sm font-semibold text-emerald-600">{success}</p> : null}

            <button
              type="submit"
              disabled={busy}
              className="w-full rounded-xl bg-[#1877f2] py-3 text-sm font-extrabold text-white transition hover:bg-[#166fe5] disabled:opacity-60"
            >
              {busy ? "Updating password..." : "Update password"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
