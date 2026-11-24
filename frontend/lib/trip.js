// The trip a visitor sketched in the home page search (date, travellers),
// kept for this browser tab so the booking form can start from it.
const KEY = "se:trip";

export function saveTrip(trip) {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(trip));
  } catch {
    // Storage can be unavailable (private mode); the search still works.
  }
}

export function loadTrip() {
  try {
    return JSON.parse(sessionStorage.getItem(KEY)) ?? {};
  } catch {
    return {};
  }
}

/** YYYY-MM-DD in India time, `offsetDays` from today. The API checks the same rule. */
export function istDate(offsetDays = 0) {
  const ist = new Date(Date.now() + 5.5 * 3600_000 + offsetDays * 86_400_000);
  return ist.toISOString().slice(0, 10);
}
