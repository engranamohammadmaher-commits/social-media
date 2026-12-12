import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { apiRequest, normalizePost } from "../api";
import { useAuth } from "../auth";
import Navbar from "../components/Navbar";
import PostCard from "../components/PostCard";
import { ArrowLeftIcon } from "../components/icons";

export default function PostDetails() {
  const { postId } = useParams();
  const navigate = useNavigate();
  const { token } = useAuth();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    apiRequest(`/posts/${postId}`, { token })
      .then((data) => {
        if (active) {
          setPost(normalizePost(data?.data?.post));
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

  return (
    <div className="min-h-screen">
      <Navbar />
      <div className="mx-auto max-w-3xl px-4 py-6">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="mb-4 inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-bold text-slate-700 transition hover:bg-slate-50"
        >
          <ArrowLeftIcon size={16} />
          Back
        </button>

        {loading ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm font-semibold text-slate-500">
            Loading post...
          </div>
        ) : null}

        {!loading && error ? (
          <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm font-semibold text-rose-700">
            {error}
          </div>
        ) : null}

        {!loading && post ? (
          <PostCard
            post={post}
            alwaysShowComments
            onChanged={(updated) => setPost({ ...post, ...updated })}
            onDeleted={() => navigate("/feed", { replace: true })}
          />
        ) : null}
      </div>
    </div>
  );
}
