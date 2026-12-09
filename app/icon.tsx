import { ImageResponse } from "next/og";

export const size = {
  width: 512,
  height: 512,
};

export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background:
            "linear-gradient(145deg, #04080d 0%, #061c18 52%, #064030 100%)",
          borderRadius: 96,
          position: "relative",
        }}
      >
        {/* エメラルドグリーンの背景グロー */}
        <div
          style={{
            position: "absolute",
            width: 380,
            height: 380,
            borderRadius: "50%",
            background:
              "radial-gradient(circle, rgba(16,185,129,0.28) 0%, rgba(16,185,129,0) 70%)",
            display: "flex",
          }}
        />

        {/* サッカーピッチライン＆シンクアクセント SVG */}
        <svg
          width="408"
          height="408"
          viewBox="0 0 142 142"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* ピッチ外枠 */}
          <rect
            x="13"
            y="22"
            width="116"
            height="98"
            rx="14"
            stroke="#34d399"
            strokeWidth="3.4"
            fill="rgba(6, 78, 59, 0.24)"
          />

          {/* ハーフウェーライン */}
          <line
            x1="71"
            y1="22"
            x2="71"
            y2="120"
            stroke="#10b981"
            strokeOpacity="0.85"
            strokeWidth="2.6"
          />

          {/* 左ペナルティエリア */}
          <path
            d="M13 48H31C33.2 48 35 49.8 35 52V90C35 92.2 33.2 94 31 94H13"
            stroke="#34d399"
            strokeOpacity="0.72"
            strokeWidth="2.5"
          />

          {/* 右ペナルティエリア */}
          <path
            d="M129 48H111C108.8 48 107 49.8 107 52V90C107 92.2 108.8 94 111 94H129"
            stroke="#34d399"
            strokeOpacity="0.72"
            strokeWidth="2.5"
          />

          {/* ペナルティアーク */}
          <path
            d="M35 61C39.5 64 41.5 67.5 41.5 71C41.5 74.5 39.5 78 35 81"
            stroke="#10b981"
            strokeOpacity="0.6"
            strokeWidth="2.2"
          />
          <path
            d="M107 61C102.5 64 100.5 67.5 100.5 71C100.5 74.5 102.5 78 107 81"
            stroke="#10b981"
            strokeOpacity="0.6"
            strokeWidth="2.2"
          />

          {/* センターサークル */}
          <circle
            cx="71"
            cy="71"
            r="21"
            stroke="#34d399"
            strokeWidth="3.1"
            fill="rgba(4, 12, 16, 0.65)"
          />

          {/* センター同期リング（エメラルドハイライト） */}
          <path
            d="M59 64C62.2 58.2 69.2 55.6 75.5 57.5C79.4 58.7 82.4 61.4 84 64.8"
            stroke="#6ee7b7"
            strokeWidth="3.1"
            strokeLinecap="round"
          />
          <path
            d="M83 78C79.8 83.8 72.8 86.4 66.5 84.5C62.6 83.3 59.6 80.6 58 77.2"
            stroke="#10b981"
            strokeWidth="3.1"
            strokeLinecap="round"
          />

          {/* センタースポット */}
          <circle cx="71" cy="71" r="4.8" fill="#34d399" />
        </svg>
      </div>
    ),
    {
      ...size,
    }
  );
}
