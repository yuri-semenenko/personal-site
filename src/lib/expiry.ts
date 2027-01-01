const YEAR_MONTH = /^(\d{4})-(0[1-9]|1[0-2])$/;

/**
 * True when a credential with the given `YYYY-MM` expiry is no longer valid at `now`.
 * A credential stays valid through the end of its expiry month (UTC); no expiry means it never lapses.
 * Throws on a malformed value so a typo in content fails the build instead of showing a stale credential.
 */
export function isExpired(expires: string | undefined, now: Date): boolean {
  if (expires === undefined) return false;

  const match = YEAR_MONTH.exec(expires);
  if (!match) throw new RangeError(`Invalid expiry "${expires}", expected YYYY-MM`);

  const [, year, month] = match;
  // `month` is 1-based, so as a 0-based index it already names the month after expiry.
  const firstInstantAfterExpiry = Date.UTC(Number(year), Number(month), 1);
  return now.getTime() >= firstInstantAfterExpiry;
}
