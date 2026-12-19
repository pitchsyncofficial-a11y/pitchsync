"use client";

import { useState } from "react";

interface ClubEmblemProps {
  src?: string | null;
  name: string;
  size?: "sm" | "md";
}

/**
 * ユヴェントス等の暗い色味のエンブレムがダーク背景（#1A1A1D）に沈まないよう、
 * クラブエンブレム画像の背後にのみ #F4F4F5 の小さな丸ベースを敷く専用コンポーネント
 */
export function ClubEmblem({ src, name, size = "md" }: ClubEmblemProps) {
  const [failed, setFailed] = useState(false);

  const boxClass = size === "sm" ? "h-6 w-6 p-0.5" : "h-7 w-7 p-1";
  const initial = (name.trim()[0] ?? "?").toUpperCase();

  if (!src || failed) {
    return (
      <span
        aria-hidden="true"
        className={`inline-flex shrink-0 items-center justify-center rounded-full border border-[#2E2E32] bg-[#F4F4F5] font-mono text-[10px] font-extrabold text-[#111113] ${boxClass}`}
      >
        {initial}
      </span>
    );
  }

  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#2E2E32] bg-[#F4F4F5] ${boxClass}`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={name}
        width={28}
        height={28}
        loading="lazy"
        decoding="async"
        onError={() => setFailed(true)}
        className="h-full w-full object-contain"
      />
    </span>
  );
}
