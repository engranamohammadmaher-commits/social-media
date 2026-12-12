import { useCallback, useEffect, useState } from "react";
import { apiRequest, normalizePost } from "../api";
import { useAuth } from "../auth";
import Navbar from "../components/Navbar";
import PostCard from "../components/PostCard";
import Avatar from "../components/Avatar";
import { MailIcon, UsersIcon } from "../components/icons";

export default function Profile() {
  const { token, user, refreshUser } = useAuth();
  const [profile, setProfile] = useState(user);
  const [tab, setTab] = useState("mine");
  const [posts, setPosts] = useState([]);
  const [saved, setSaved] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError("");
    try {
      const [profileData, mine, bookmarks] = await Promise.all([
        apiRequest("/users/profile-data", { token }),
        apiRequest("/posts/feed?only=me&limit=20", { token }),
        apiRequest("/users/bookmarks?limit=20", { token }),
      ]);
      setProfile(profileData?.data?.user || user);
      setPosts((mine?.data?.posts || []).map(normalizePost));
      setSaved((bookmarks?.data?.bookmarks || []).map(normalizePost));
      refreshUser().catch(() => {});
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    load();
  }, [load]);

  function handleDeleted(id) {
    setPosts((current) => current.filter((post) => post._id !== id));
    setSaved((current) => current.filter((post) => post._id !== id));
  }

  function handleChanged(updated) {
    setPosts((current) => current.map((post) => (post._id === updated._id ? { ...post, ...updated } : post)));
  }

  const visible = tab === "mine" ? posts : saved;

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="mx-auto max-w-4xl px-4 py-6">
        <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
          <div className="h-32 bg-gradient-to-r from-[#00298d] via-[#1877f2] to-[#9ec5ff] sm:h-40" />
          <div className="px-4 pb-5 sm:px-6">
            <div className="-mt-12 flex items-end gap-4 sm:-mt-16">
              <Avatar src={profile?.photo} name={profile?.name} size={112} ring className="border-4 border-white" />
            </div>
            <div className="mt-3 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h1 className="text-3xl font-black text-slate-900 sm:text-4xl">{profile?.name}</h1>
                <p className="mt-1 text-sm font-bold text-slate-500">@{profile?.username}</p>
                <span className="mt-2 inline-flex items-center gap-1 rounded-full border border-[#d7e7ff] bg-[#eef6ff] px-3 py-1 text-xs font-bold text-[#0b57d0]">
                  <UsersIcon size={13} />
                  Route Posts member
                </span>
              </div>
              <div className="grid w-full grid-cols-3 gap-2 sm:w-[420px]">
                <div className="rounded-2xl border border-slate-200 bg-white px-3 py-3 text-center">
                  <p className="text-[11px] font-bold uppercase tracking-wide text-slate-500">Followers</p>
                  <p className="mt-1 text-2xl font-black text-slate-900">{profile?.followersCount ?? 0}</p>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white px-3 py-3 text-center">
                  <p className="text-[11px] font-bold uppercase tracking-wide text-slate-500">Following</p>
                  <p className="mt-1 text-2xl font-black text-slate-900">{profile?.followingCount ?? 0}</p>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white px-3 py-3 text-center">
                  <p className="text-[11px] font-bold uppercase tracking-wide text-slate-500">Bookmarks</p>
                  <p className="mt-1 text-2xl font-black text-slate-900">{profile?.bookmarksCount ?? 0}</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-[minmax(0,1fr)_220px]">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="text-base font-extrabold text-slate-900">About</h2>
            <div className="mt-3 flex flex-col gap-2 text-sm font-medium text-slate-600">
              <p className="flex items-center gap-2">
                <MailIcon size={16} className="text-slate-400" />
                {profile?.email}
              </p>
              <p className="flex items-center gap-2">
                <UsersIcon size={16} className="text-slate-400" />
                Active on Route Posts
              </p>
            </div>
          </div>
          <div className="space-y-3">
            <div className="rounded-2xl border border-slate-200 bg-[#f6faff] p-4">
              <p className="text-[11px] font-bold uppercase tracking-wide text-slate-500">My Posts</p>
              <p className="mt-1 text-2xl font-black text-slate-900">{posts.length}</p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-[#f6faff] p-4">
              <p className="text-[11px] font-bold uppercase tracking-wide text-slate-500">Saved Posts</p>
              <p className="mt-1 text-2xl font-black text-slate-900">{saved.length}</p>
            </div>
          </div>
        </div>

        <div className="mt-5 flex items-center gap-1 rounded-2xl border border-slate-200 bg-white p-1.5 shadow-sm">
          <button
            type="button"
            onClick={() => setTab("mine")}
            className={`rounded-xl px-4 py-2 text-sm font-extrabold transition ${
              tab === "mine" ? "bg-[#e7f3ff] text-[#1877f2]" : "text-slate-600 hover:bg-slate-50"
            }`}
          >
            My Posts
          </button>
          <button
            type="button"
            onClick={() => setTab("saved")}
            className={`rounded-xl px-4 py-2 text-sm font-extrabold transition ${
              tab === "saved" ? "bg-[#e7f3ff] text-[#1877f2]" : "text-slate-600 hover:bg-slate-50"
            }`}
          >
            Saved
          </button>
          <span className="ml-auto rounded-full bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-600">
            {visible.length}
          </span>
        </div>

        <div className="mt-4 space-y-4">
          {loading ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm font-semibold text-slate-500">
              Loading profile...
            </div>
          ) : null}

          {!loading && error ? (
            <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm font-semibold text-rose-700">
              {error}
            </div>
          ) : null}

          {!loading && !error && visible.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm font-extrabold text-slate-700">
              {tab === "mine" ? "You have not posted anything yet." : "No saved posts yet."}
            </div>
          ) : null}

          {visible.map((post) => (
            <PostCard
              key={post._id}
              post={post}
              showDate
              onChanged={handleChanged}
              onDeleted={handleDeleted}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
