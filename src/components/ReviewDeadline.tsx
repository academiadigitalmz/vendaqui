import { hoursLeft, type ReviewKind } from "@/lib/review-policy";
import { Badge } from "@/components/ui";

/** Waiting time of a review in the backoffice queues; flags the ones past the promised time. */
export function ReviewDeadline({
  submittedAt,
  kind,
}: {
  submittedAt?: string | null;
  kind: ReviewKind;
}) {
  if (!submittedAt) return null;
  const left = hoursLeft(submittedAt, kind);
  if (left < 0)
    return (
      <Badge tone="danger" dot>
        Prazo ultrapassado há {Math.max(1, Math.floor(-left))} h
      </Badge>
    );
  return (
    <Badge tone={left < 6 ? "warning" : "neutral"} dot>
      Restam {Math.max(1, Math.floor(left))} h
    </Badge>
  );
}
