interface BrandMarkProps {
  size?: number;
  className?: string;
}

export default function BrandMark({
  size = 42,
  className,
}: BrandMarkProps) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="WonderLab"
    >
      <defs>
        <linearGradient
          id="wonderlab-spark"
          x1="8"
          y1="8"
          x2="40"
          y2="40"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#C4B5FD" />
          <stop offset="0.55" stopColor="#A78BFA" />
          <stop offset="1" stopColor="#67E8F9" />
        </linearGradient>

        <filter
          id="wonderlab-glow"
          x="-50%"
          y="-50%"
          width="200%"
          height="200%"
        >
          <feGaussianBlur stdDeviation="2" />
        </filter>
      </defs>

      {/* Open orbit */}
      <path
        d="M34.6 8.9 A19 19 0 0 1 39 33.7"
        stroke="#A78BFA"
        strokeWidth="2"
        strokeLinecap="round"
        opacity="0.9"
      />

      <path
        d="M13.2 39 A19 19 0 0 1 8.9 14"
        stroke="#67E8F9"
        strokeWidth="2"
        strokeLinecap="round"
        opacity="0.9"
      />

      {/* Discovery spark */}
      <path
        d="
          M24 8
          L29 19
          L40 24
          L29 29
          L24 40
          L19 29
          L8 24
          L19 19
          Z
        "
        fill="url(#wonderlab-spark)"
        filter="url(#wonderlab-glow)"
        opacity="0.35"
      />

      <path
        d="
          M24 8
          L29 19
          L40 24
          L29 29
          L24 40
          L19 29
          L8 24
          L19 19
          Z
        "
        fill="url(#wonderlab-spark)"
      />

      <circle
        cx="24"
        cy="24"
        r="4"
        fill="#FFFFFF"
      />
    </svg>
  );
}