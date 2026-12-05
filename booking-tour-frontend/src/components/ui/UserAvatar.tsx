"use client";

import { useState } from "react";

interface UserAvatarProps {
  name?: string | null;
  picture?: string | null;
  size?: number;
  className?: string;
}

function initialsOf(name?: string | null) {
  const letters = (name ?? "").split(" ").filter(Boolean).slice(-2).map((part) => part[0]).join("");
  return letters.toUpperCase() || "U";
}

export default function UserAvatar({ name, picture, size = 32, className = "" }: UserAvatarProps) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const showImage = Boolean(picture) && picture !== failedUrl;

  return (
    <span
      className={`inline-grid shrink-0 place-items-center overflow-hidden rounded-full bg-teal-50 font-black text-teal-700 ${className}`}
      style={{ width: size, height: size, fontSize: Math.round(size * 0.38) }}
    >
      {showImage ? (
        <img
          src={picture as string}
          alt={name ?? "Avatar"}
          className="h-full w-full object-cover"
          onError={() => setFailedUrl(picture ?? null)}
        />
      ) : (
        initialsOf(name)
      )}
    </span>
  );
}
