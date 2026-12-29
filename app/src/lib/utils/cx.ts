type ClassValue = string | false | null | undefined;

/** Joins class names, skipping falsy values: cx("p-4", isActive && "bg-primary"). */
export function cx(...classes: ClassValue[]): string {
  return classes.filter(Boolean).join(" ");
}
