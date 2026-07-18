import { useId } from "react";
import type { NarcisLogoMarkProps } from "./NarcisLogoMark.type";

export function NarcisLogoMark({ size = "sm", className }: NarcisLogoMarkProps) {
  const uid = useId().replace(/:/g, "");
  const petalId = `nlm-petal-${uid}`;
  const bgId = `nlm-bg-${uid}`;
  const sizeClass = size === "md" ? "nlm-mark--md" : "nlm-mark--sm";
  const classes = ["nlm-mark", sizeClass, className].filter(Boolean).join(" ");

  return (
    <svg className={classes} viewBox="0 0 512 512" aria-hidden>
        <defs>
          <linearGradient id={petalId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#2563eb" />
            <stop offset="100%" stopColor="#93c5fd" />
          </linearGradient>
          <linearGradient id={bgId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#0b1220" />
            <stop offset="100%" stopColor="#1f2937" />
          </linearGradient>
        </defs>
        <rect width="512" height="512" rx="112" fill={`url(#${bgId})`} />
        <g transform="translate(256 256)">
          <ellipse cx="0" cy="-118" rx="44" ry="108" fill={`url(#${petalId})`} />
          <ellipse cx="0" cy="-118" rx="44" ry="108" fill={`url(#${petalId})`} transform="rotate(60)" />
          <ellipse cx="0" cy="-118" rx="44" ry="108" fill={`url(#${petalId})`} transform="rotate(120)" />
          <ellipse cx="0" cy="-118" rx="44" ry="108" fill={`url(#${petalId})`} transform="rotate(180)" />
          <ellipse cx="0" cy="-118" rx="44" ry="108" fill={`url(#${petalId})`} transform="rotate(240)" />
          <ellipse cx="0" cy="-118" rx="44" ry="108" fill={`url(#${petalId})`} transform="rotate(300)" />
          <circle r="36" fill="#f9fafb" opacity="0.95" />
          <circle r="18" fill="#2563eb" />
        </g>
    </svg>
  );
}
