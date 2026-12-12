import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../auth";
import Avatar from "./Avatar";
import { HomeIcon, KeyIcon, LogoutIcon, MenuIcon, UserIcon } from "./icons";

const navClass = ({ isActive }) =>
  `inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-bold transition ${
    isActive ? "bg-[#e7f3ff] text-[#1877f2]" : "text-slate-600 hover:bg-slate-100"
  }`;

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    function handleClick(event) {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  function handleLogout() {
    setOpen(false);
    logout();
    navigate("/auth", { replace: true });
  }

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-[1400px] items-center justify-between gap-3 px-4">
        <Link to="/feed" className="flex items-center gap-2">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#00298d] text-[9px] font-black tracking-widest text-white">
            ROUTE
          </span>
          <span className="text-xl font-black text-slate-900">Route Posts</span>
        </Link>

        <nav className="hidden items-center gap-1 rounded-full border border-slate-200 bg-white p-1 shadow-sm sm:flex">
          <NavLink to="/feed" className={navClass}>
            <HomeIcon size={18} />
            Feed
          </NavLink>
          <NavLink to="/profile" className={navClass}>
            <UserIcon size={18} />
            Profile
          </NavLink>
        </nav>

        <div className="relative" ref={menuRef}>
          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            className="flex items-center gap-2 rounded-full border border-slate-200 bg-white py-1 pl-1 pr-2 transition hover:bg-slate-50"
          >
            <Avatar src={user?.photo} name={user?.name} size={34} />
            <span className="hidden max-w-[120px] truncate text-sm font-bold text-slate-800 sm:block">
              {user?.name || "Account"}
            </span>
            <MenuIcon size={18} className="text-slate-500" />
          </button>

          {open ? (
            <div className="absolute right-0 mt-2 w-56 overflow-hidden rounded-2xl border border-slate-200 bg-white p-1 shadow-xl">
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  navigate("/profile");
                }}
                className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-sm font-bold text-slate-700 transition hover:bg-slate-50"
              >
                <UserIcon size={17} className="text-slate-500" />
                Profile
              </button>
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  navigate("/settings/password");
                }}
                className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-sm font-bold text-slate-700 transition hover:bg-slate-50"
              >
                <KeyIcon size={17} className="text-slate-500" />
                Change password
              </button>
              <button
                type="button"
                onClick={handleLogout}
                className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-sm font-bold text-rose-600 transition hover:bg-rose-50"
              >
                <LogoutIcon size={17} />
                Log out
              </button>
            </div>
          ) : null}
        </div>
      </div>
    </header>
  );
}
