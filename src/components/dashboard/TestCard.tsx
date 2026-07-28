import Badge from "components/common/Badge";
import RowActions, { type RowActionType } from "components/dashboard/RowActions";
import { formatDate } from "utils";
import type { Test } from "utils/types";

interface TestCardProps {
  test: Test;
  subjectName: string;
  onAction: (type: RowActionType, test: Test) => void;
}

const TestCard = ({ test, subjectName, onAction }: TestCardProps) => (
  <div className="card p-5">
    <div className="mb-2 flex items-center justify-between gap-3">
      <span className="font-semibold text-ink-900">{test.name}</span>
      <Badge variant={test.status === "live" ? "success" : "neutral"}>
        {test.status === "live" ? "Live" : "Draft"}
      </Badge>
    </div>
    <div className="mb-4 flex justify-between text-sm text-ink-500">
      <span>{subjectName}</span>
      <span>{test.created_at ? formatDate(test.created_at) : "—"}</span>
    </div>
    <RowActions onAction={(type) => onAction(type, test)} />
  </div>
);

export default TestCard;
