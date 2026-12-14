/**
 * PREVIEW_ONLY — not a production adapter.
 *
 * Do not import this module from:
 *   src/lib/dentaai/**
 *   src/routes/api/**
 *   src/lib/db*
 *
 * Field names here intentionally differ from the clinic API
 * (chartCode, not chart_number). There is no fetch, no session
 * cookie, and no function that can be swapped in for persistence.
 */

export const MODULE_ROLE = "PREVIEW_ONLY_NOT_A_PRODUCTION_ADAPTER" as const;

export function asProductionAdapter(): never {
  throw new Error(
    "DentalVision preview fixtures are not a drop-in replacement for persistence, inference, or CDSS. Import rejected.",
  );
}
