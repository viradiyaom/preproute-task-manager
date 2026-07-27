import { cx } from "utils";

const Logo = ({ className }: { className?: string }) => (
  <svg
    className={cx("logo", className)}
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

export default Logo;
