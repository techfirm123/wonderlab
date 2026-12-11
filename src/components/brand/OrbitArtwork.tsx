export default function OrbitArtwork() {
  return (
    <div
      className="orbit-artwork"
      aria-hidden="true"
    >
      <div className="orbit-artwork-glow" />

      <svg
        viewBox="0 0 560 560"
        className="orbit-artwork-svg"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <radialGradient id="orbit-core">
            <stop stopColor="#D8C9FF" />
            <stop offset="0.32" stopColor="#A78BFA" />
            <stop offset="1" stopColor="#A78BFA" stopOpacity="0" />
          </radialGradient>

          <linearGradient
            id="orbit-line"
            x1="80"
            y1="100"
            x2="480"
            y2="470"
          >
            <stop stopColor="#A78BFA" stopOpacity="0.1" />
            <stop offset="0.5" stopColor="#A78BFA" stopOpacity="0.8" />
            <stop offset="1" stopColor="#67E8F9" stopOpacity="0.2" />
          </linearGradient>

          <filter id="orbit-blur">
            <feGaussianBlur stdDeviation="12" />
          </filter>
        </defs>

        {/* Outer orbital rings */}
        <g opacity="0.65">
          <ellipse
            cx="280"
            cy="280"
            rx="230"
            ry="118"
            stroke="url(#orbit-line)"
            strokeWidth="1"
            transform="rotate(-32 280 280)"
          />

          <ellipse
            cx="280"
            cy="280"
            rx="210"
            ry="145"
            stroke="#67E8F9"
            strokeOpacity="0.18"
            strokeWidth="1"
            transform="rotate(38 280 280)"
          />

          <ellipse
            cx="280"
            cy="280"
            rx="165"
            ry="165"
            stroke="#A78BFA"
            strokeOpacity="0.2"
            strokeWidth="1"
            strokeDasharray="4 12"
          />
        </g>

        {/* Orbiting points */}
        <circle
          cx="102"
          cy="158"
          r="5"
          fill="#67E8F9"
        />

        <circle
          cx="470"
          cy="329"
          r="5"
          fill="#A78BFA"
        />

        <circle
          cx="314"
          cy="54"
          r="3"
          fill="#FBBF72"
        />

        <circle
          cx="162"
          cy="454"
          r="4"
          fill="#A78BFA"
        />

        {/* Core ambient glow */}
        <circle
          cx="280"
          cy="280"
          r="110"
          fill="#A78BFA"
          opacity="0.16"
          filter="url(#orbit-blur)"
        />

        <circle
          cx="280"
          cy="280"
          r="73"
          fill="url(#orbit-core)"
          opacity="0.42"
        />

        {/* Central spark */}
        <path
          d="
            M280 198
            L300 260
            L362 280
            L300 300
            L280 362
            L260 300
            L198 280
            L260 260
            Z
          "
          fill="url(#orbit-core)"
        />

        <circle
          cx="280"
          cy="280"
          r="11"
          fill="#FFFFFF"
        />

        {/* Small stars */}
        <g fill="#E5DFFF">
          <circle cx="213" cy="107" r="2" />
          <circle cx="400" cy="153" r="2" />
          <circle cx="91" cy="351" r="2" />
          <circle cx="390" cy="430" r="2" />
          <circle cx="255" cy="470" r="2" />
        </g>
      </svg>

      <div className="orbit-caption orbit-caption-top">
        EXPLORE
      </div>

      <div className="orbit-caption orbit-caption-bottom">
        DISCOVER
      </div>
    </div>
  );
}