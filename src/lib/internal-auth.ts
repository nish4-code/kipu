import { timingSafeEqual } from "node:crypto";
import { isAdminRequest } from "./admin-auth";

export function isAuthorized(request: Request): boolean {
  if (isAdminRequest(request)) return true;
  const expected = process.env.INTERNAL_API_TOKEN ?? "";
  const header = request.headers.get("authorization") ?? "";
  if (!expected || !header.startsWith("Bearer ")) return false;
  const provided = Buffer.from(header.slice(7));
  const wanted = Buffer.from(expected);
  if (provided.length !== wanted.length) return false;
  return timingSafeEqual(provided, wanted);
}
