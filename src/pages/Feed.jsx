import { useCallback, useEffect, useState } from "react";
import { apiRequest, normalizePost } from "../api";
import { useAuth } from "../auth";
import Navbar from "../components/Navbar";
import PostCard from "../components/PostCard";
import PostComposer from "../components/PostComposer";
import SuggestedFriends from "../components/SuggestedFriends";
import { BookmarkIcon, HomeIcon, UserIcon, UsersIcon } from "../components/icons";

const tabs = [
  { key: "feed", label: "Feed", Icon: HomeIcon, path: "/posts/feed?only=following" },
  { key: "mine", label: "My Posts", Icon: UserIcon, path: "/posts/feed?only=me" },
  { key: "community", label: "Community", Icon: UsersIcon, path: "/posts/feed?only=all" },
  { key: "saved", label: "Saved", Icon: BookmarkIcon, path: "/users/bookmarks" },
];

const PAGE_SIZE = 5;

export default function Feed() {
  const { token } = useAuth();
  const [tab, setTab] = useState("feed");
  const [posts, setPosts] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState("");

  const currentTab = tabs.find((item) => item.key === tab) || tabs[0];

  const load = useCallback(
    async (nextPage, replace) => {
      if (!token) return;
      if (replace) {
        setLoading(true);
      } else {
        setLoadingMore(true);
      }
      setError("");
      try {
        const separator = currentTab.path.includes("?") ? "&" : "?";
        const data = await apiRequest(`${currentTab.path}${separator}page=${nextPage}&limit=${PAGE_SIZE}`, {
          token,
        });
        const list = (data?.data?.posts || data?.data?.bookmarks || []).map(normalizePost);
        const pagination = data?.meta?.pagination;
        setPosts((current) => (replace ? list : [...current, ...list]));
        setPage(nextPage);
        setHasMore(Boolean(pagination && pagination.nextPage));
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    [token, currentTab.path]
  );

  useEffect(() => {
    load(1, true);
  }, [load]);

  function handleCreated() {
    load(1, true);
  }

  function handleChanged(updated) {
    setPosts((current) => current.map((post) => (post._id === updated._id ? { ...post, ...updated } : post)));
  }

  function handleDeleted(id) {
    setPosts((current) => current.filter((post) => post._id !== id));
  }

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="mx-auto grid max-w-[1400px] grid-cols-1 gap-6 px-4 py-6 lg:grid-cols-[250px_minmax(0,1fr)_340px]">
        <aside className="hidden lg:block">
          <div className="sticky top-24 rounded-2xl border border-slate-200 bg-white p-2 shadow-sm">
            {tabs.map(({ key, label, Icon }) => (
              <button
                key={key}
                type="button"
                onClick={() => setTab(key)}
                className={`mb-1 flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-bold transition ${
                  tab === key ? "bg-[#e7f3ff] text-[#1877f2]" : "text-slate-700 hover:bg-slate-50"
                }`}
              >
                <Icon size={19} />
                {label}
              </button>
            ))}
          </div>
        </aside>

        <main className="space-y-4">
          <div className="flex items-center gap-2 overflow-x-auto lg:hidden">
            {tabs.map(({ key, label }) => (
              <button
                key={key}
                type="button"
                onClick={() => setTab(key)}
                className={`whitespace-nowrap rounded-full px-4 py-2 text-sm font-bold transition ${
                  tab === key ? "bg-[#e7f3ff] text-[#1877f2]" : "bg-white text-slate-700"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <PostComposer onCreated={handleCreated} />

          {loading ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm font-semibold text-slate-500">
              Loading posts...
            </div>
          ) : null}

          {!loading && error ? (
            <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm font-semibold text-rose-700">
              {error}
            </div>
          ) : null}

          {!loading && !error && posts.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
              <p className="text-base font-extrabold text-slate-700">
                {tab === "saved" ? "No saved posts yet." : "No posts yet. Be the first one to publish."}
              </p>
            </div>
          ) : null}

          {posts.map((post) => (
            <PostCard
              key={post._id}
              post={post}
              onChanged={handleChanged}
              onDeleted={handleDeleted}
            />
          ))}

          {!loading && posts.length > 0 && hasMore ? (
            <button
              type="button"
              onClick={() => load(page + 1, false)}
              disabled={loadingMore}
              className="w-full rounded-2xl border border-slate-200 bg-white py-3 text-sm font-extrabold text-[#1877f2] transition hover:bg-[#f6faff] disabled:opacity-60"
            >
              {loadingMore ? "Loading..." : "Load more"}
            </button>
          ) : null}

          {!loading && posts.length > 0 && !hasMore ? (
            <p className="py-2 text-center text-xs font-semibold text-slate-400">You reached the end</p>
          ) : null}
        </main>

        <aside className="hidden lg:block">
          <div className="sticky top-24">
            <SuggestedFriends />
          </div>
        </aside>
      </div>
    </div>
  );
}
