import { useEffect, useMemo, useState } from "react";
import { apiRequest } from "../api";
import { useAuth } from "../auth";
import Avatar from "./Avatar";
import { CommentIcon, ImageIcon, MoreIcon, PencilIcon, SendIcon, SmileIcon, ThumbsUpIcon, TrashIcon } from "./icons";
import { firstWord, timeAgo } from "../utils";

export default function CommentsSection({ postId, onCountChange }) {
  const { user, token } = useAuth();
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [sort, setSort] = useState("relevant");
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [openMenu, setOpenMenu] = useState("");
  const [editingId, setEditingId] = useState("");
  const [editText, setEditText] = useState("");
  const [likes, setLikes] = useState({});
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState("");
  const [fileInputKey, setFileInputKey] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    apiRequest(`/posts/${postId}/comments?limit=50`, { token })
      .then((data) => {
        if (active) {
          const list = data?.data?.comments || [];
          setComments(list);
          onCountChange?.(list.length);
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
  }, [postId, token]);

  const sorted = useMemo(() => {
    const list = [...comments];
    if (sort === "newest") {
      list.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
    }
    return list;
  }, [comments, sort]);

  function pickImage(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    setImage(file);
    setPreview(URL.createObjectURL(file));
    event.target.value = "";
    setFileInputKey((value) => value + 1);
  }

  async function handleAdd() {
    const content = text.trim();
    if ((!content && !image) || busy) return;
    setBusy(true);
    setError("");
    try {
      let data;
      if (image) {
        const form = new FormData();
        form.set("content", content);
        form.set("image", image);
        data = await apiRequest(`/posts/${postId}/comments`, { method: "POST", token, body: form });
      } else {
        data = await apiRequest(`/posts/${postId}/comments`, {
          method: "POST",
          token,
          body: { content },
        });
      }
      const created = data?.data?.comment;
      if (created) {
        setComments((current) => [...current, created]);
        onCountChange?.(comments.length + 1);
      }
      setText("");
      setImage(null);
      setPreview("");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function handleSaveEdit(id) {
    const content = editText.trim();
    if (!content) return;
    setBusy(true);
    try {
      const data = await apiRequest(`/posts/${postId}/comments/${id}`, {
        method: "PUT",
        token,
        body: { content },
      });
      const updated = data?.data?.comment;
      setComments((current) =>
        current.map((comment) =>
          comment._id === id ? { ...comment, content: updated?.content ?? content } : comment
        )
      );
      setEditingId("");
      setEditText("");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete(id) {
    setBusy(true);
    try {
      await apiRequest(`/posts/${postId}/comments/${id}`, { method: "DELETE", token });
      setComments((current) => current.filter((comment) => comment._id !== id));
      onCountChange?.(Math.max(0, comments.length - 1));
      setOpenMenu("");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function handleLike(id) {
    try {
      const data = await apiRequest(`/posts/${postId}/comments/${id}/like`, {
        method: "PUT",
        token,
      });
      setLikes((current) => ({
        ...current,
        [id]: {
          liked: data?.data?.liked ?? !current[id]?.liked,
          likesCount: data?.data?.likesCount ?? current[id]?.likesCount ?? 0,
        },
      }));
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="border-t border-slate-200 bg-white">
      <div className="flex items-center justify-between gap-2 px-4 py-3">
        <div className="flex items-center gap-2">
          <p className="text-sm font-extrabold text-slate-900">Comments</p>
          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-bold text-slate-600">
            {comments.length}
          </span>
        </div>
        <select
          value={sort}
          onChange={(event) => setSort(event.target.value)}
          className="rounded-xl border border-slate-200 bg-white px-2 py-1 text-xs font-bold text-slate-700 outline-none transition focus:border-[#1877f2]"
        >
          <option value="relevant">Most relevant</option>
          <option value="newest">Newest</option>
        </select>
      </div>

      <div className="space-y-2 px-4">
        {loading ? (
          <div className="rounded-lg border border-slate-200 bg-white px-3 py-4 text-center text-sm text-slate-500">
            Loading comments...
          </div>
        ) : null}

        {!loading && sorted.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white px-4 py-8 text-center">
            <div className="mx-auto mb-3 inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#eef3ff] text-[#1877f2]">
              <CommentIcon size={22} />
            </div>
            <p className="text-lg font-extrabold text-slate-800">No comments yet</p>
            <p className="mt-1 text-sm font-medium text-slate-500">Be the first to comment.</p>
          </div>
        ) : null}

        {sorted.map((comment) => {
          const isOwner = String(comment.commentCreator?._id) === String(user?._id);
          const likeState = likes[comment._id] || {
            liked: (comment.likes || []).some((id) => String(id) === String(user?._id)),
            likesCount: comment.likesCount ?? comment.likes?.length ?? 0,
          };

          return (
            <div key={comment._id} className="relative flex items-start gap-2">
              <Avatar src={comment.commentCreator?.photo} name={comment.commentCreator?.name} size={32} className="mt-0.5" />
              <div className="min-w-0 flex-1">
                {editingId === comment._id ? (
                  <div className="rounded-2xl border border-slate-200 bg-slate-50 p-2">
                    <textarea
                      aria-label="Edit comment"
                      value={editText}
                      onChange={(event) => setEditText(event.target.value)}
                      rows={2}
                      className="w-full resize-none rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 outline-none focus:border-[#1877f2]"
                    />
                    <div className="mt-1 flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingId("");
                          setEditText("");
                        }}
                        className="rounded-lg px-2 py-1 text-xs font-bold text-slate-600 hover:bg-slate-200"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSaveEdit(comment._id)}
                        disabled={busy}
                        className="rounded-lg bg-[#1877f2] px-3 py-1 text-xs font-bold text-white hover:bg-[#166fe5]"
                      >
                        Save
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="inline-block max-w-full rounded-2xl bg-[#f0f2f5] px-3 py-2">
                    <p className="text-sm font-extrabold text-slate-900">{comment.commentCreator?.name}</p>
                    <p className="text-[11px] font-semibold text-slate-500">
                      @{comment.commentCreator?.username || "user"} · {timeAgo(comment.createdAt)}
                    </p>
                    {comment.content ? (
                      <p dir="auto" className="mt-1 whitespace-pre-wrap break-words text-sm text-slate-800">
                        {comment.content}
                      </p>
                    ) : null}
                    {comment.image ? (
                      <img
                        src={comment.image}
                        alt="Comment"
                        className="mt-2 max-h-56 w-full rounded-xl object-cover"
                      />
                    ) : null}
                  </div>
                )}

                <div className="mt-1 flex items-center gap-3 pl-1 text-[11px] font-bold text-slate-500">
                  <button
                    type="button"
                    onClick={() => handleLike(comment._id)}
                    className={`inline-flex items-center gap-1 transition hover:text-[#1877f2] ${
                      likeState.liked ? "text-[#1877f2]" : ""
                    }`}
                  >
                    <ThumbsUpIcon size={13} />
                    Like ({likeState.likesCount})
                  </button>
                  {isOwner ? (
                    <div className="relative">
                      <button
                        type="button"
                        aria-label="Comment options"
                        onClick={() => setOpenMenu((value) => (value === comment._id ? "" : comment._id))}
                        className="inline-flex items-center gap-1 rounded-md px-1 py-0.5 transition hover:bg-slate-100"
                      >
                        <MoreIcon size={14} />
                      </button>
                      {openMenu === comment._id ? (
                        <div className="absolute left-0 top-full z-20 mt-1 w-36 overflow-hidden rounded-xl border border-slate-200 bg-white py-1 shadow-lg">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingId(comment._id);
                              setEditText(comment.content || "");
                              setOpenMenu("");
                            }}
                            className="flex w-full items-center gap-2 px-3 py-2 text-left text-xs font-bold text-slate-700 hover:bg-slate-50"
                          >
                            <PencilIcon size={13} />
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(comment._id)}
                            className="flex w-full items-center gap-2 px-3 py-2 text-left text-xs font-bold text-rose-600 hover:bg-rose-50"
                          >
                            <TrashIcon size={13} />
                            Delete
                          </button>
                        </div>
                      ) : null}
                    </div>
                  ) : null}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {error ? <p className="px-4 pt-2 text-sm font-semibold text-rose-600">{error}</p> : null}

      <div className="p-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-2">
          <div className="flex items-start gap-2">
            <Avatar src={user?.photo} name={user?.name} size={32} className="mt-1" />
            <textarea
              value={text}
              onChange={(event) => setText(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey) {
                  event.preventDefault();
                  handleAdd();
                }
              }}
              rows={1}
              placeholder={`Comment as ${user?.name || "you"}...`}
              className="min-h-9 flex-1 resize-none bg-transparent px-1 py-2 text-sm text-slate-800 outline-none"
            />
          </div>
          {preview ? (
            <div className="relative mt-2 overflow-hidden rounded-xl border border-slate-200">
              <img src={preview} alt="Selected" className="max-h-40 w-full object-cover" />
              <button
                type="button"
                onClick={() => {
                  setImage(null);
                  setPreview("");
                }}
                className="absolute right-2 top-2 rounded-lg bg-black/50 px-2 py-1 text-[11px] font-bold text-white"
              >
                Remove
              </button>
            </div>
          ) : null}
          <div className="mt-1 flex items-center justify-between gap-2">
            <div className="flex items-center gap-1">
              <label className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-slate-500 transition hover:bg-slate-100">
                <ImageIcon size={16} />
                <input key={fileInputKey} type="file" accept="image/*" className="hidden" onChange={pickImage} />
              </label>
              <button
                type="button"
                onClick={() => setText((value) => `${value}${value ? " " : ""}😊`)}
                className="inline-flex h-8 w-8 items-center justify-center rounded-full text-slate-500 transition hover:bg-slate-100"
              >
                <SmileIcon size={16} />
              </button>
            </div>
            <button
              type="button"
              aria-label="Send comment"
              onClick={handleAdd}
              disabled={(!text.trim() && !image) || busy}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#1877f2] text-white transition hover:bg-[#166fe5] disabled:bg-slate-300"
            >
              <SendIcon size={16} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
