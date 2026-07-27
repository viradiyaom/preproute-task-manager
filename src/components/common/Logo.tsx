import { cx } from "utils";

interface LogoProps {
  className?: string;
  compact?: boolean;
}

const Logo = ({ className, compact = false }: LogoProps) => {
  if (compact) {
    return (
      <svg
        className={cx("shrink-0", className)}
        width="32"
        height="32"
        viewBox="0 0 32 32"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label="PrepRoute"
      >
        <rect width="32" height="32" rx="8" fill="#5988EF" />
        <text
          x="16"
          y="22"
          fontFamily="Inter, sans-serif"
          fontSize="16"
          fontWeight="700"
          fill="white"
          textAnchor="middle"
        >
          P
        </text>
      </svg>
    );
  }

  return (
    <svg
      className={cx("shrink-0", className)}
      width="132"
      height="24"
      viewBox="0 0 132 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="PrepRoute"
    >
      <path
        d="M2 6 Q6 2 10 6 T18 6 T26 6"
        stroke="#111827"
        strokeWidth="2.4"
        strokeLinecap="round"
        fill="none"
      />
      <text x="0" y="21" fontFamily="Inter, sans-serif" fontSize="18" fontWeight="700">
        <tspan fill="#5988EF">Prep</tspan>
        <tspan fill="#111827">Route</tspan>
      </text>
    </svg>
  );
};

export default Logo;
