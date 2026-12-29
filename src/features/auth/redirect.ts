/**
 * Memastikan path redirect aman (hanya path relatif internal, bukan //evil.com).
 */
export function getSafeRedirectPath(
  nextPath: string | null | undefined,
  fallback = "/"
): string {
  if (!nextPath) return fallback;
  const trimmed = nextPath.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//")) {
    return fallback;
  }
  return trimmed;
}
