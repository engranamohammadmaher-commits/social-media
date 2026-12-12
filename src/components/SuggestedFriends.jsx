import { useEffect, useState } from "react";
import { apiRequest } from "../api";
import { useAuth } from "../auth";
import Avatar from "./Avatar";
import { SearchIcon, UsersIcon } from "./icons";

export default function SuggestedFriends() {
  const { token } = useAuth();
  const [friends, setFriends] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [following, setFollowing] = useState({});
  const [busyId, setBusyId] = useState("");

  useEffect(() => {
    let active = true;
    apiRequest("/users/suggestions?limit=5", { token })
      .then((data) => {
        if (active) {
          setFriends(data?.data?.suggestions || []);
        }
      })
      .catch((err) => {
        if (active) {
          setError(err.message);
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, [token]);

  async function handleFollow(id) {
    setBusyId(id);
    try {
      const data = await apiRequest(`/users/${id}/follow`, { method: "PUT", token });
      const isFollowing = data?.data?.following ?? !following[id];
      setFollowing((current) => ({ ...current, [id]: isFollowing }));
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId("");
    }
  }

  const visible = friends.filter((friend) => {
    const term = query.trim().toLowerCase();
    if (!term) return true;
    return (
      friend.name?.toLowerCase().includes(term) || friend.username?.toLowerCase().includes(term)
    );
  });

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <UsersIcon size={18} className="text-[#1877f2]" />
          <h3 className="text-base font-extrabold text-slate-900">Suggested Friends</h3>
        </div>
        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-bold text-slate-600">
          {friends.length}
        </span>
      </div>

      <label className="relative mb-3 block">
        <SearchIcon size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search friends..."
          className="w-full rounded-full border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm font-medium text-slate-700 outline-none transition focus:border-[#1877f2] focus:bg-white"
        />
      </label>

      {loading ? (
        <p className="px-1 py-3 text-sm font-semibold text-slate-500">Loading suggestions...</p>
      ) : null}
      {!loading && error ? <p className="px-1 py-3 text-sm font-semibold text-rose-600">{error}</p> : null}
      {!loading && !error && visible.length === 0 ? (
        <p className="px-1 py-3 text-sm font-semibold text-slate-500">No friends found.</p>
      ) : null}

      <div className="space-y-2">
        {visible.map((friend) => {
          const isFollowing = following[friend._id];
          return (
            <div
              key={friend._id}
              className="flex items-center gap-3 rounded-2xl border border-slate-100 bg-white p-2.5 transition hover:border-slate-200"
            >
              <Avatar src={friend.photo} name={friend.name} size={42} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-extrabold text-slate-900">{friend.name}</p>
                <p className="truncate text-xs font-semibold text-[#1877f2]">@{friend.username}</p>
                <p className="mt-1 inline-flex rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-600">
                  {friend.followersCount ?? 0} followers
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleFollow(friend._id)}
                disabled={busyId === friend._id}
                className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-extrabold transition ${
                  isFollowing
                    ? "bg-slate-100 text-slate-600 hover:bg-slate-200"
                    : "bg-[#e7f3ff] text-[#1877f2] hover:bg-[#d8ebff]"
                }`}
              >
                <UsersIcon size={13} />
                {busyId === friend._id ? "..." : isFollowing ? "Following" : "Follow"}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
