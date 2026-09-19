/**
 * Fingerprint device intelligence configuration.
 *
 * The public API key is designed to live in client code; env vars exist so a
 * deployment can repoint to another workspace without a code edit.
 * Region must match the workspace region (ap).
 */
export const FINGERPRINT_API_KEY =
  process.env.NEXT_PUBLIC_FINGERPRINT_API_KEY?.trim() || "eAGqkd6drSGLpCl84U3o";

export const FINGERPRINT_REGION =
  (process.env.NEXT_PUBLIC_FINGERPRINT_REGION?.trim() as "ap" | "us" | "eu") ||
  "ap";
