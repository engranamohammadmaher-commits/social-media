import { useState } from "react";
import { initials } from "../utils";

export default function Avatar({ src, name, size = 40, className = "", ring = false }) {
  const [broken, setBroken] = useState(false);
  const style = { width: size, height: size };
  const wrapper = `inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#e7f3ff] text-[#1877f2] font-extrabold ${ring ? "ring-2 ring-white" : ""} ${className}`;

  if (!src || broken) {
    return (
      <span className={wrapper} style={{ ...style, fontSize: Math.max(12, size / 2.8) }}>
        {initials(name)}
      </span>
    );
  }

  return (
    <img
      src={src}
      alt={name || "User"}
      style={style}
      onError={() => setBroken(true)}
      className={`shrink-0 rounded-full object-cover ${ring ? "ring-2 ring-white" : ""} ${className}`}
    />
  );
}
