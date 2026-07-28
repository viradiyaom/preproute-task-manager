export const formatDate = (isoDate: string): string =>
  new Date(isoDate).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

export const cx = (...classes: Array<string | false | null | undefined>): string =>
  classes.filter(Boolean).join(" ");

export const getNameById = <T extends { id: string; name: string }>(
  items: T[],
  id: string | undefined,
): string => items.find((item) => item.id === id)?.name ?? id ?? "";
