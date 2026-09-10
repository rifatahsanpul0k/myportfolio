export function Landscape({ className = "" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 600 560"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient
          id="sky"
          x1="300"
          y1="0"
          x2="300"
          y2="560"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#e7ebe0" />
          <stop offset="1" stopColor="#f5f3e9" />
        </linearGradient>
        <pattern id="grain" width="5" height="5" patternUnits="userSpaceOnUse">
          <circle cx="1" cy="1" r=".55" fill="#244638" opacity=".12" />
        </pattern>
      </defs>
      <rect width="600" height="560" fill="url(#sky)" />
      <circle cx="424" cy="133" r="48" fill="#d8a767" />
      <path
        d="M0 260 100 194 151 214 235 156 324 210 399 181 476 224 530 197 600 241V560H0Z"
        fill="#bac8b4"
      />
      <path
        d="m0 311 95-60 102 23 88-66 95 72 79-26 84 57 57-35v284H0Z"
        fill="#829f86"
      />
      <path
        d="M0 387c70-66 93-62 157-48 95 21 89-64 165-38 98 34 121 102 278 4v255H0Z"
        fill="#527a64"
      />
      <path
        d="M0 421c80-28 114 49 202 14 85-35 74-100 169-60 94 40 154 40 229 8v177H0Z"
        fill="#2a5545"
      />
      <path
        d="M0 491c83-91 162-15 229-11 59 4 83-44 167-2 73 36 132 11 204-32v114H0Z"
        fill="#173e31"
      />
      <path
        d="M355 340c-45 49 39 52-8 80-47 29-80 27-75 55 4 25 80 35 91 85"
        stroke="#dce0cd"
        strokeWidth="3"
        opacity=".65"
      />
      <path
        d="M0 462c91-57 127 15 208-17m167-43c74 37 138 37 225-8M0 520c98-51 153-7 219-14m214 7c76 19 124-9 167-30"
        stroke="#bdccae"
        opacity=".18"
      />
      <path
        d="m131 121 9-4 9 4m8 6 7-3 7 3"
        stroke="#527a64"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <rect width="600" height="560" fill="url(#grain)" />
    </svg>
  );
}
