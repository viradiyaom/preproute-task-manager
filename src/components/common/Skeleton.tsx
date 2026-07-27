import { cx } from "utils";

const Skeleton = ({ className }: { className?: string }) => (
  <div className={cx("animate-pulse rounded-md bg-muted-bg", className)} />
);

export default Skeleton;
