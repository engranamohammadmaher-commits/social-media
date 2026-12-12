import { useRef, useState } from "react";
import { apiRequest } from "../api";
import { useAuth } from "../auth";
import Avatar from "./Avatar";
import { GlobeIcon, ImageIcon, LockIcon, SendIcon, SmileIcon, UsersIcon } from "./icons";
import { firstWord } from "../utils";

const options = [
  { value: "public", label: "Public", Icon: GlobeIcon },
  { value: "following", label: "Followers", Icon: UsersIcon },
  { value: "only_me", label: "Only me", Icon: LockIcon },
];

export default function PostComposer({ onCreated }) {
  const { user, token } = useAuth();
  const [body, setBody] = useState("");
  const [privacy, setPrivacy] = useState("public");
  const [privacyOpen, setPrivacyOpen] = useState(false);
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const fileRef = useRef(null);

  const current = options.find((option) => option.value === privacy) || options[0];
  const canPost = body.trim().length > 0 || Boolean(image);

  function handleFile(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    setImage(file);
    setPreview(URL.createObjectURL(file));
    event.target.value = "";
  }

  function clearImage() {
    setImage(null);
    setPreview("");
  }

  async function handleSubmit() {
    if (!canPost || busy) return;
    setBusy(true);
    setError("");
    try {
      let data;
      if (image) {
        const form = new FormData();
        form.set("body", body.trim());
        form.set("privacy", privacy);
        form.set("image", image);
        data = await apiRequest("/posts", { method: "POST", token, body: form });
      } else {
        data = await apiRequest("/posts", {
          method: "POST",
          token,
          body: { body: body.trim(), privacy },
        });
      }
      setBody("");
      clearImage();
      setPrivacy("public");
      if (onCreated) {
        onCreated(data?.data?.post);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex items-center gap-3">
        <Avatar src={user?.photo} name={user?.name} size={44} />
        <div>
          <p className="text-sm font-extrabold text-slate-900">{user?.name}</p>
          <div className="relative mt-1">
            <button
              type="button"
              onClick={() => setPrivacyOpen((value) => !value)}
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-2.5 py-1 text-xs font-bold text-slate-600 transition hover:bg-slate-50"
            >
              <current.Icon size={13} className="text-slate-500" />
              {current.label}
            </button>
            {privacyOpen ? (
              <div className="absolute left-0 top-full z-20 mt-1 w-40 overflow-hidden rounded-xl border border-slate-200 bg-white py-1 shadow-lg">
                {options.map(({ value, label, Icon }) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => {
                      setPrivacy(value);
                      setPrivacyOpen(false);
                    }}
                    className="flex w-full items-center gap-2 px-3 py-2 text-left text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                  >
                    <Icon size={13} />
                    {label}
                  </button>
                ))}
              </div>
            ) : null}
          </div>
        </div>
      </div>

      <textarea
        value={body}
        onChange={(event) => setBody(event.target.value)}
        rows={4}
        placeholder={`What's on your mind, ${firstWord(user?.name)}?`}
        className="mt-3 w-full resize-none rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-[17px] leading-relaxed text-slate-800 outline-none transition focus:border-[#1877f2] focus:bg-white"
      />

      {preview ? (
        <div className="relative mt-2 overflow-hidden rounded-2xl border border-slate-200">
          <img src={preview} alt="Selected" className="max-h-72 w-full object-cover" />
          <button
            type="button"
            onClick={clearImage}
            className="absolute right-2 top-2 rounded-lg bg-black/50 px-2 py-1 text-xs font-bold text-white"
          >
            Remove
          </button>
        </div>
      ) : null}

      {error ? <p className="mt-2 text-sm font-semibold text-rose-600">{error}</p> : null}

      <div className="mt-3 border-t border-slate-200 pt-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-bold text-slate-600 transition hover:bg-slate-50"
            >
              <ImageIcon size={16} className="text-emerald-600" />
              Photo/video
            </button>
            <button
              type="button"
              onClick={() => setBody((value) => `${value}${value ? " " : ""}😊`)}
              className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-bold text-slate-600 transition hover:bg-slate-50"
            >
              <SmileIcon size={16} className="text-amber-500" />
              Feeling/activity
            </button>
          </div>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={!canPost || busy}
            className="inline-flex items-center gap-2 rounded-xl bg-[#1877f2] px-5 py-2.5 text-sm font-extrabold text-white transition hover:bg-[#166fe5] disabled:bg-[#9ec5ff]"
          >
            {busy ? "Posting..." : "Post"}
            <SendIcon size={16} />
          </button>
        </div>
        <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleFile} />
      </div>
    </div>
  );
}
