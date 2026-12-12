import { useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../api";
import { useAuth } from "../auth";
import Avatar from "./Avatar";
import CommentsSection from "./CommentsSection";
import ConfirmDialog from "./ConfirmDialog";
import { CommentIcon, GlobeIcon, LockIcon, MoreIcon, PencilIcon, ShareIcon, ThumbsUpIcon, TrashIcon, UsersIcon } from "./icons";
import { fullDate, timeAgo } from "../utils";

const privacyMeta = {
  public: { label: "Public", Icon: GlobeIcon },
  following: { label: "Followers", Icon: UsersIcon },
  only_me: { label: "Only me", Icon: LockIcon },
};

function SharedPost({ post }) {
  if (!post) return null;
  return (
    <div className="mt-3 rounded-2xl border border-slate-200 p-3">
      <div className="flex items-center gap-2">
        <Avatar src={post.user?.photo} name={post.user?.name} size={28} />
        <div>
          <p className="text-xs font-extrabold text-slate-900">{post.user?.name}</p>
          <p className="text-[11px] font-semibold text-slate-500">@{post.user?.username}</p>
        </div>
      </div>
      <span className="mt-2 inline-flex rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-500">
        Original Post
      </span>
      {post.body ? <p dir="auto" className="mt-2 whitespace-pre-wrap text-sm text-slate-800">{post.body}</p> : null}
      {post.image ? (
        <img src={post.image} alt="Shared" className="mt-2 max-h-64 w-full rounded-xl object-cover" />
      ) : null}
    </div>
  );
}

export default function PostCard({ post, onChanged, onDeleted, alwaysShowComments = false, showDate = false }) {
  const { user, token } = useAuth();
  const [liked, setLiked] = useState(
    (post.likes || []).some((id) => String(id) === String(user?._id))
  );
  const [likesCount, setLikesCount] = useState(post.likesCount ?? post.likes?.length ?? 0);
  const [commentsCount, setCommentsCount] = useState(post.commentsCount ?? 0);
  const [sharesCount, setSharesCount] = useState(post.sharesCount ?? 0);
  const [sharing, setSharing] = useState(false);
  const [showComments, setShowComments] = useState(alwaysShowComments);
  const [menuOpen, setMenuOpen] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editBody, setEditBody] = useState(post.body || "");
  const [editPrivacy, setEditPrivacy] = useState(post.privacy || "public");
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const isOwner = String(post.user?._id) === String(user?._id);
  const meta = privacyMeta[post.privacy] || privacyMeta.public;
  const body = post.body || "";
  const shortBody = !alwaysShowComments && body.length > 280 ? `${body.slice(0, 280)}...` : body;

  async function sharePost() {
    if (sharing) return;
    setSharing(true);
    setError("");
    try {
      await apiRequest(`/posts/${post._id}/share`, { method: "POST", token });
      setSharesCount((value) => value + 1);
    } catch (err) {
      setError(err.message);
    } finally {
      setSharing(false);
    }
  }

  async function toggleLike() {
    try {
      const data = await apiRequest(`/posts/${post._id}/like`, { method: "PUT", token });
      setLiked(Boolean(data?.data?.liked));
      setLikesCount(data?.data?.likesCount ?? likesCount + (data?.data?.liked ? 1 : -1));
    } catch (err) {
      setError(err.message);
    }
  }

  async function saveEdit() {
    if (!editBody.trim()) return;
    setBusy(true);
    setError("");
    try {
      const data = await apiRequest(`/posts/${post._id}`, {
        method: "PUT",
        token,
        body: { body: editBody.trim(), privacy: editPrivacy },
      });
      const updated = data?.data?.post;
      onChanged?.({ ...post, body: updated?.body ?? editBody.trim(), privacy: updated?.privacy ?? editPrivacy });
      setEditing(false);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function removePost() {
    setBusy(true);
    try {
      await apiRequest(`/posts/${post._id}`, { method: "DELETE", token });
      setConfirmOpen(false);
      onDeleted?.(post._id);
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-start gap-3 p-4">
        <Avatar src={post.user?.photo} name={post.user?.name} size={44} />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-extrabold text-slate-900">{post.user?.name}</p>
          <div className="flex flex-wrap items-center gap-1 text-xs font-semibold text-slate-500">
            <span className="text-slate-600">@{post.user?.username || "user"}</span>
            <span>·</span>
            <span>{timeAgo(post.createdAt)}</span>
            <span>·</span>
            <span className="inline-flex items-center gap-1">
              <meta.Icon size={12} />
              {meta.label}
            </span>
          </div>
        </div>
        {isOwner ? (
          <div className="relative">
            <button
              type="button"
              aria-label="Post options"
              onClick={() => setMenuOpen((value) => !value)}
              className="rounded-full p-1.5 text-slate-500 transition hover:bg-slate-100"
            >
              <MoreIcon size={18} />
            </button>
            {menuOpen ? (
              <div className="absolute right-0 top-full z-20 mt-1 w-40 overflow-hidden rounded-xl border border-slate-200 bg-white py-1 shadow-lg">
                <button
                  type="button"
                  onClick={() => {
                    setEditing(true);
                    setEditBody(post.body || "");
                    setEditPrivacy(post.privacy || "public");
                    setMenuOpen(false);
                  }}
                  className="flex w-full items-center gap-2 px-3 py-2 text-left text-xs font-bold text-slate-700 hover:bg-slate-50"
                >
                  <PencilIcon size={13} />
                  Edit post
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setConfirmOpen(true);
                    setMenuOpen(false);
                  }}
                  className="flex w-full items-center gap-2 px-3 py-2 text-left text-xs font-bold text-rose-600 hover:bg-rose-50"
                >
                  <TrashIcon size={13} />
                  Delete post
                </button>
              </div>
            ) : null}
          </div>
        ) : null}
      </div>

      {shortBody ? (
        <p dir="auto" className="whitespace-pre-wrap break-words px-4 pb-3 text-[15px] leading-relaxed text-slate-800">
          {shortBody}
        </p>
      ) : null}

      {post.image ? (
        <img src={post.image} alt="Post" className="max-h-[520px] w-full bg-slate-50 object-cover" />
      ) : null}

      <SharedPost post={post.sharedPost} />

      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-xs font-bold text-slate-500">
        <span className="inline-flex items-center gap-1.5">
          <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#1877f2] text-white">
            <ThumbsUpIcon size={11} />
          </span>
          {likesCount} likes
        </span>
        <div className="flex items-center gap-3">
          <span>{sharesCount} shares</span>
          <span>{commentsCount} comments</span>
          <Link to={`/posts/${post._id}`} className="rounded-md px-2 py-1 text-[#1877f2] transition hover:bg-[#e7f3ff]">
            View details
          </Link>
        </div>
      </div>

      <div className="mx-4 border-t border-slate-200" />

      <div className="grid grid-cols-3 gap-1 p-1">
        <button
          type="button"
          onClick={toggleLike}
          className={`inline-flex items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-bold transition hover:bg-slate-50 ${
            liked ? "text-[#1877f2]" : "text-slate-600"
          }`}
        >
          <ThumbsUpIcon size={18} />
          Like
        </button>
        <button
          type="button"
          onClick={() => setShowComments((value) => !value)}
          className="inline-flex items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-bold text-slate-600 transition hover:bg-slate-50"
        >
          <CommentIcon size={18} />
          Comment
        </button>
        <button
          type="button"
          onClick={sharePost}
          disabled={sharing}
          className="inline-flex items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-bold text-slate-600 transition hover:bg-slate-50 disabled:opacity-60"
        >
          <ShareIcon size={18} />
          {sharing ? "Sharing..." : "Share"}
        </button>
      </div>

      {showDate ? (
        <div className="flex justify-end px-4 pb-3 text-[11px] font-semibold text-slate-500">
          {fullDate(post.createdAt)}
        </div>
      ) : null}

      {error ? <p className="px-4 pb-3 text-sm font-semibold text-rose-600">{error}</p> : null}

      {showComments ? (
        <CommentsSection
          postId={post._id}
          onCountChange={(count) => setCommentsCount(count)}
        />
      ) : null}

      {editing ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 px-4">
          <div className="w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-5 shadow-2xl">
            <h3 className="text-lg font-extrabold text-slate-900">Edit post</h3>
            <textarea
              value={editBody}
              onChange={(event) => setEditBody(event.target.value)}
              rows={5}
              className="mt-3 w-full resize-none rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-[15px] text-slate-800 outline-none focus:border-[#1877f2] focus:bg-white"
            />
            <select
              value={editPrivacy}
              onChange={(event) => setEditPrivacy(event.target.value)}
              className="mt-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-bold text-slate-700 outline-none focus:border-[#1877f2]"
            >
              <option value="public">Public</option>
              <option value="following">Followers</option>
              <option value="only_me">Only me</option>
            </select>
            <div className="mt-4 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-bold text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={saveEdit}
                disabled={busy || !editBody.trim()}
                className="rounded-xl bg-[#1877f2] px-4 py-2 text-sm font-bold text-white transition hover:bg-[#166fe5] disabled:opacity-60"
              >
                {busy ? "Saving..." : "Save"}
              </button>
            </div>
          </div>
        </div>
      ) : null}

      <ConfirmDialog
        open={confirmOpen}
        title="Delete post?"
        message="This post and its comments will be removed. This cannot be undone."
        loading={busy}
        onCancel={() => setConfirmOpen(false)}
        onConfirm={removePost}
      />
    </article>
  );
}
