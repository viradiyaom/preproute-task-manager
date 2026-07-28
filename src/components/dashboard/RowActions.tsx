import { Eye, SquarePen, Trash2 } from "lucide-react";
import Tooltip from "components/common/Tooltip";

export type RowActionType = "view" | "edit" | "delete";

const actions: { type: RowActionType; label: string; icon: typeof Eye; className: string }[] = [
  {
    type: "view",
    label: "View",
    icon: Eye,
    className: "text-ink-500 hover:bg-muted-bg hover:text-ink-900",
  },
  {
    type: "edit",
    label: "Edit",
    icon: SquarePen,
    className: "text-ink-500 hover:bg-muted-bg hover:text-ink-900",
  },
  {
    type: "delete",
    label: "Delete",
    icon: Trash2,
    className: "text-danger-600 hover:bg-danger-50",
  },
];

interface RowActionsProps {
  onAction: (type: RowActionType) => void;
}

const RowActions = ({ onAction }: RowActionsProps) => (
  <div className="flex justify-end gap-1.5">
    {actions.map(({ type, label, icon: Icon, className }) => (
      <Tooltip key={type} label={label}>
        <button
          onClick={() => onAction(type)}
          className={`flex size-8 items-center justify-center rounded-lg ${className}`}
          aria-label={`${label} test`}
        >
          <Icon className="size-4" strokeWidth={2} />
        </button>
      </Tooltip>
    ))}
  </div>
);

export default RowActions;
