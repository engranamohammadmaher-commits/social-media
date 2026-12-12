import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../auth";
import { CalendarIcon, LockIcon, MailIcon, UserIcon } from "../components/icons";

const emptyRegister = {
  name: "",
  username: "",
  email: "",
  gender: "",
  dateOfBirth: "",
  password: "",
  rePassword: "",
};

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-3 text-sm font-medium text-slate-800 outline-none transition focus:border-[#1877f2] focus:bg-white";

const stats = [
  { value: "2012", label: "FOUNDED" },
  { value: "40K+", label: "GRADUATES" },
  { value: "50+", label: "PARTNER COMPANIES" },
  { value: "5", label: "BRANCHES" },
  { value: "20", label: "DIPLOMAS AVAILABLE" },
];

export default function AuthPage() {
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState("login");
  const [loginForm, setLoginForm] = useState({ login: "", password: "" });
  const [registerForm, setRegisterForm] = useState(emptyRegister);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  function switchTab(next) {
    setTab(next);
    setError("");
  }

  async function handleLogin(event) {
    event.preventDefault();
    if (!loginForm.login.trim() || !loginForm.password) {
      setError("Please enter your email or username and your password.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      await login({ login: loginForm.login.trim(), password: loginForm.password });
      navigate("/feed", { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function handleRegister(event) {
    event.preventDefault();
    if (!registerForm.name.trim() || !registerForm.email.trim()) {
      setError("Name and email are required.");
      return;
    }
    if (registerForm.password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    if (registerForm.password !== registerForm.rePassword) {
      setError("Passwords do not match.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const payload = {
        name: registerForm.name.trim(),
        email: registerForm.email.trim(),
        password: registerForm.password,
        rePassword: registerForm.rePassword,
        gender: registerForm.gender || "male",
        dateOfBirth: registerForm.dateOfBirth || "2000-01-01",
      };
      if (registerForm.username.trim()) {
        payload.username = registerForm.username.trim();
      }
      await register(payload);
      navigate("/feed", { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center bg-[#f0f2f5] px-4 py-10">
      <div className="mx-auto flex w-full max-w-5xl flex-col items-center gap-10 lg:flex-row lg:items-center lg:justify-between">
        <div className="w-full max-w-lg">
          <h1 className="text-5xl font-black tracking-tight text-[#00298d] sm:text-6xl">Route Posts</h1>
          <p className="mt-4 text-lg font-semibold text-slate-700">
            Connect with friends and the world around you on Route Posts.
          </p>

          <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <p className="text-xs font-black uppercase tracking-widest text-[#1877f2]">About Route Academy</p>
            <h2 className="mt-2 text-lg font-extrabold text-slate-900">
              Egypt's Leading IT Training Center Since 2012
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Route Academy is the premier IT training center in Egypt, established in 2012. We specialize in
              delivering high-quality training courses in programming, web development, and application
              development. We've identified the unique challenges people may face when learning new technology
              and made efforts to provide strategies to overcome them.
            </p>
            <div className="mt-4 grid grid-cols-3 gap-2">
              {stats.map((item) => (
                <div key={item.label} className="rounded-xl border border-slate-200 bg-[#f6faff] px-3 py-2">
                  <p className="text-lg font-black text-slate-900">{item.value}</p>
                  <p className="text-[10px] font-bold uppercase tracking-wide text-slate-500">{item.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => switchTab("login")}
              className={`rounded-lg py-2 text-sm font-extrabold transition ${
                tab === "login" ? "bg-white text-[#1877f2] shadow-sm" : "text-slate-600"
              }`}
            >
              Login
            </button>
            <button
              type="button"
              onClick={() => switchTab("register")}
              className={`rounded-lg py-2 text-sm font-extrabold transition ${
                tab === "register" ? "bg-white text-[#1877f2] shadow-sm" : "text-slate-600"
              }`}
            >
              Register
            </button>
          </div>

          {tab === "login" ? (
            <form onSubmit={handleLogin} className="mt-5">
              <h2 className="text-2xl font-black text-slate-900">Log in to Route Posts</h2>
              <p className="mt-1 text-sm font-medium text-slate-500">Log in and continue your social journey.</p>

              <div className="mt-4 space-y-3">
                <label className="relative block">
                  <UserIcon size={17} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    value={loginForm.login}
                    onChange={(event) => setLoginForm({ ...loginForm, login: event.target.value })}
                    placeholder="Email or username"
                    className={inputClass}
                  />
                </label>
                <label className="relative block">
                  <LockIcon size={17} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="password"
                    value={loginForm.password}
                    onChange={(event) => setLoginForm({ ...loginForm, password: event.target.value })}
                    placeholder="Password"
                    className={inputClass}
                  />
                </label>
              </div>

              {error ? <p className="mt-3 text-sm font-semibold text-rose-600">{error}</p> : null}

              <button
                type="submit"
                disabled={busy}
                className="mt-4 w-full rounded-xl bg-[#00298d] py-3 text-sm font-extrabold text-white transition hover:bg-[#001f6b] disabled:opacity-60"
              >
                {busy ? "Logging in..." : "Log In"}
              </button>
            </form>
          ) : (
            <form onSubmit={handleRegister} className="mt-5">
              <h2 className="text-2xl font-black text-slate-900">Create a new account</h2>
              <p className="mt-1 text-sm font-medium text-slate-500">It is quick and easy.</p>

              <div className="mt-4 space-y-3">
                <label className="relative block">
                  <UserIcon size={17} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    value={registerForm.name}
                    onChange={(event) => setRegisterForm({ ...registerForm, name: event.target.value })}
                    placeholder="Full name"
                    className={inputClass}
                  />
                </label>
                <label className="relative block">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm font-bold text-slate-400">@</span>
                  <input
                    value={registerForm.username}
                    onChange={(event) => setRegisterForm({ ...registerForm, username: event.target.value })}
                    placeholder="Username (optional)"
                    className={inputClass}
                  />
                </label>
                <label className="relative block">
                  <MailIcon size={17} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="email"
                    value={registerForm.email}
                    onChange={(event) => setRegisterForm({ ...registerForm, email: event.target.value })}
                    placeholder="Email address"
                    className={inputClass}
                  />
                </label>
                <label className="relative block">
                  <UserIcon size={17} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                  <select
                    value={registerForm.gender}
                    onChange={(event) => setRegisterForm({ ...registerForm, gender: event.target.value })}
                    className={`${inputClass} appearance-none`}
                  >
                    <option value="">Select gender</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                  </select>
                </label>
                <label className="relative block">
                  <CalendarIcon size={17} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="date"
                    value={registerForm.dateOfBirth}
                    onChange={(event) => setRegisterForm({ ...registerForm, dateOfBirth: event.target.value })}
                    className={inputClass}
                  />
                </label>
                <label className="relative block">
                  <LockIcon size={17} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="password"
                    value={registerForm.password}
                    onChange={(event) => setRegisterForm({ ...registerForm, password: event.target.value })}
                    placeholder="Password"
                    className={inputClass}
                  />
                </label>
                <label className="relative block">
                  <LockIcon size={17} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="password"
                    value={registerForm.rePassword}
                    onChange={(event) => setRegisterForm({ ...registerForm, rePassword: event.target.value })}
                    placeholder="Confirm password"
                    className={inputClass}
                  />
                </label>
              </div>

              {error ? <p className="mt-3 text-sm font-semibold text-rose-600">{error}</p> : null}

              <button
                type="submit"
                disabled={busy}
                className="mt-4 w-full rounded-xl bg-[#00298d] py-3 text-sm font-extrabold text-white transition hover:bg-[#001f6b] disabled:opacity-60"
              >
                {busy ? "Creating account..." : "Create New Account"}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
