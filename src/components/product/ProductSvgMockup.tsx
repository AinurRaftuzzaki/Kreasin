interface ProductSvgMockupProps {
  categorySlug: string;
  colorHex: string;
  side?: "front" | "back";
  className?: string;
}

export function ProductSvgMockup({
  categorySlug,
  colorHex,
  side = "front",
  className = "h-48 w-48",
}: ProductSvgMockupProps) {
  const strokeColor = "#a1a1aa";

  if (categorySlug === "tote-bag") {
    return (
      <svg
        viewBox="0 0 240 260"
        className={className}
        role="img"
        aria-label={`Preview tote bag sisi ${side === "front" ? "depan" : "belakang"}`}
      >
        {/* Tali bahu */}
        <path
          d="M78 88 C78 28, 162 28, 162 88"
          fill="none"
          stroke={colorHex}
          strokeWidth="12"
          strokeLinecap="round"
        />
        <path
          d="M78 88 C78 28, 162 28, 162 88"
          fill="none"
          stroke={strokeColor}
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        {/* Badan tote bag */}
        <path
          d="M48 86 L192 86 L198 228 C198 234 193 238 187 238 L53 238 C47 238 42 234 42 228 Z"
          fill={colorHex}
          stroke={strokeColor}
          strokeWidth="2"
        />
        {/* Jahitan atas */}
        <line
          x1="50"
          y1="96"
          x2="190"
          y2="96"
          stroke={strokeColor}
          strokeWidth="1"
          strokeDasharray="4 4"
          opacity="0.6"
        />
      </svg>
    );
  }

  if (categorySlug === "mug") {
    return (
      <svg
        viewBox="0 0 240 240"
        className={className}
        role="img"
        aria-label={`Preview mug sisi ${side === "front" ? "depan" : "belakang"}`}
      >
        {/* Gagang mug */}
        <path
          d={
            side === "front"
              ? "M168 82 C206 82, 206 164, 168 164"
              : "M72 82 C34 82, 34 164, 72 164"
          }
          fill="none"
          stroke={colorHex}
          strokeWidth="16"
          strokeLinecap="round"
        />
        <path
          d={
            side === "front"
              ? "M168 82 C206 82, 206 164, 168 164"
              : "M72 82 C34 82, 34 164, 72 164"
          }
          fill="none"
          stroke={strokeColor}
          strokeWidth="2"
          strokeLinecap="round"
        />
        {/* Badan mug */}
        <rect
          x="56"
          y="58"
          width="116"
          height="132"
          rx="12"
          fill={colorHex}
          stroke={strokeColor}
          strokeWidth="2"
        />
        {/* Bibir atas mug */}
        <ellipse
          cx="114"
          cy="60"
          rx="58"
          ry="10"
          fill={colorHex}
          stroke={strokeColor}
          strokeWidth="2"
        />
      </svg>
    );
  }

  // Default: Kaos
  return (
    <svg
      viewBox="0 0 260 260"
      className={className}
      role="img"
      aria-label={`Preview kaos sisi ${side === "front" ? "depan" : "belakang"}`}
    >
      <path
        d="M84 36 L44 58 L22 106 L58 122 L72 94 L72 228 L188 228 L188 94 L202 122 L238 106 L216 58 L176 36 C164 52, 96 52, 84 36 Z"
        fill={colorHex}
        stroke={strokeColor}
        strokeWidth="2"
        strokeLinejoin="round"
      />
      {/* Kerah */}
      {side === "front" ? (
        <path
          d="M92 38 C108 62, 152 62, 168 38"
          fill="none"
          stroke={strokeColor}
          strokeWidth="2"
        />
      ) : (
        <path
          d="M92 38 C110 46, 150 46, 168 38"
          fill="none"
          stroke={strokeColor}
          strokeWidth="2"
        />
      )}
    </svg>
  );
}
