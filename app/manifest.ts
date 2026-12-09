import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "PitchSync",
    short_name: "PitchSync",
    description:
      "欧州サッカーの試合日程をGoogleカレンダーへ全自動同期するWebアプリ",
    start_url: "/",
    display: "standalone",
    background_color: "#060913",
    theme_color: "#060913",
    icons: [
      {
        src: "/apple-icon.png",
        sizes: "180x180",
        type: "image/png",
      },
      {
        src: "/icon.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  };
}
