/** Time the team commits to for each kind of review, counted from the submission. */
export const REVIEW_HOURS = { kyc: 24, product: 48 } as const;
export type ReviewKind = keyof typeof REVIEW_HOURS;

const HOUR = 3_600_000;

/** Hours still left (negative when overdue) for a review submitted at `submittedAt`. */
export function hoursLeft(submittedAt: string, kind: ReviewKind, now = Date.now()) {
  const deadline = new Date(submittedAt).getTime() + REVIEW_HOURS[kind] * HOUR;
  return (deadline - now) / HOUR;
}

/** "24 horas", "48 horas": how long the team commits to for this review, as shown to producers. */
export function reviewWindow(kind: ReviewKind) {
  return `${REVIEW_HOURS[kind]} horas`;
}
