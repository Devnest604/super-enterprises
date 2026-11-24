import { cacheLife } from "next/cache";

// cacheComponents forbids `new Date()` during prerender; cache it for a day instead.
export async function getCurrentYear() {
  "use cache";
  cacheLife("days");
  return new Date().getFullYear();
}

export default async function CurrentYear() {
  return getCurrentYear();
}
