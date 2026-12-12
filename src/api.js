export const BASE_URL = "https://route-posts.routemisr.com";

export async function apiRequest(path, options = {}) {
  const { method = "GET", body, token } = options;
  const headers = {};
  let payload;

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  if (body instanceof FormData) {
    payload = body;
  } else if (body !== undefined && body !== null) {
    headers["Content-Type"] = "application/json";
    payload = JSON.stringify(body);
  }

  let response;
  try {
    response = await fetch(`${BASE_URL}${path}`, { method, headers, body: payload });
  } catch {
    throw new Error("Network error. Check your internet connection and try again.");
  }

  const data = await response.json().catch(() => null);

  if (!response.ok || !data || data.success === false) {
    const raw = data?.errors;
    const detail = Array.isArray(raw) ? raw.join(", ") : raw;
    throw new Error(detail || data?.message || "Something went wrong. Please try again.");
  }

  return data;
}

export function normalizePost(post) {
  if (!post) return null;
  return {
    ...post,
    user: typeof post.user === "string" ? { _id: post.user } : post.user,
    id: post._id || post.id,
    likesCount: post.likesCount ?? post.likes?.length ?? 0,
    commentsCount: post.commentsCount ?? 0,
    sharesCount: post.sharesCount ?? 0,
  };
}
