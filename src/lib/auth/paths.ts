const DEFAULT_AFTER_LOGIN = "/dashboard";

export function sanitizeNextPath(value: string | null | undefined): string {
  if (!value) {
    return DEFAULT_AFTER_LOGIN;
  }

  if (!value.startsWith("/")) {
    return DEFAULT_AFTER_LOGIN;
  }

  if (value.startsWith("//") || value.includes("://")) {
    return DEFAULT_AFTER_LOGIN;
  }

  if (value === "/login" || value.startsWith("/login?")) {
    return DEFAULT_AFTER_LOGIN;
  }

  return value;
}
