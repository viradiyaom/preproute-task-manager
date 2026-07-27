import { cx } from "utils";

const sizeClass = {
  sm: "size-4 border-2",
  md: "size-6 border-2",
  lg: "size-9 border-[3px]",
};

const Spinner = ({
  size = "md",
  className,
}: {
  size?: keyof typeof sizeClass;
  className?: string;
}) => (
  <span
    className={cx(
      "inline-block rounded-full border-current/25 border-t-current animate-spin",
      sizeClass[size],
      className,
    )}
    role="status"
    aria-label="Loading"
  />
);

export default Spinner;
