const LoginIllustration = ({ className }: { className?: string }) => (
  <svg
    className={className}
    viewBox="0 0 280 340"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    role="img"
    aria-label="Illustration of an hourglass on a desk beside a laptop"
  >
    <circle cx="70" cy="70" r="4" fill="#93C5FD" />
    <circle cx="230" cy="120" r="3" fill="#93C5FD" />
    <path d="M50 40 L58 40 M54 36 L54 44" stroke="#93C5FD" strokeWidth="2" strokeLinecap="round" />
    <path
      d="M214 90 L222 90 M218 86 L218 94"
      stroke="#93C5FD"
      strokeWidth="2"
      strokeLinecap="round"
    />

    <rect x="20" y="230" width="240" height="8" rx="4" fill="#8B93A6" />
    <line x1="30" y1="238" x2="30" y2="290" stroke="#8B93A6" strokeWidth="3" />
    <line x1="250" y1="238" x2="250" y2="290" stroke="#8B93A6" strokeWidth="3" />

    <g>
      <rect
        x="42"
        y="168"
        width="60"
        height="42"
        rx="3"
        fill="#EFF6FF"
        stroke="#60A5FA"
        strokeWidth="2.5"
      />
      <rect x="48" y="174" width="48" height="30" rx="1.5" fill="#DBEAFE" />
      <path
        d="M30 216 L114 216 L106 226 L38 226 Z"
        fill="#DBEAFE"
        stroke="#60A5FA"
        strokeWidth="2"
      />
    </g>

    <g>
      <rect x="128" y="46" width="44" height="12" rx="2" fill="#93C5FD" />
      <path
        d="M132 58 L168 58 L154 100 Q150 108 146 100 L132 58 Z"
        fill="#EFF6FF"
        stroke="#3B82F6"
        strokeWidth="2.5"
      />
      <path
        d="M132 182 L168 182 L154 140 Q150 132 146 140 L132 182 Z"
        fill="#EFF6FF"
        stroke="#3B82F6"
        strokeWidth="2.5"
      />
      <rect x="128" y="182" width="44" height="12" rx="2" fill="#93C5FD" />
      <circle cx="150" cy="96" r="3" fill="#1E3A8A" />
    </g>

    <g>
      <circle cx="150" cy="118" r="14" fill="#FDE68A" stroke="#1F2937" strokeWidth="2" />
      <circle cx="145" cy="116" r="1.6" fill="#1F2937" />
      <circle cx="155" cy="116" r="1.6" fill="#1F2937" />
      <path d="M145 122 Q150 125 155 122" stroke="#1F2937" strokeWidth="1.5" fill="none" />
      <path
        d="M138 132 Q150 145 162 132 L166 165 Q150 172 134 165 Z"
        fill="#3B82F6"
        stroke="#1F2937"
        strokeWidth="2"
      />
      <path
        d="M138 145 Q120 150 118 160"
        stroke="#1F2937"
        strokeWidth="2.5"
        strokeLinecap="round"
        fill="none"
      />
      <circle cx="116" cy="162" r="6" fill="none" stroke="#1F2937" strokeWidth="2" />
    </g>
  </svg>
);

export default LoginIllustration;
