export const PUBLIC_ROUTES = ["/", "/login"] as const;

export const AUTHENTICATED_ROUTES = [
  "/dashboard",
  "/inquiries",
  "/settings",
] as const;

export function isAuthenticatedRoute(pathname: string): boolean {
  return AUTHENTICATED_ROUTES.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`),
  );
}

export function isLoginRoute(pathname: string): boolean {
  return pathname === "/login";
}
