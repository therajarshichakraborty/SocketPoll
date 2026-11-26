import { useNavigate } from "react-router-dom";
import {
  BarChart3,
  Copy,
  ExternalLink,
  Lock,
  MoreHorizontal,
  Rocket,
  Trash2,
  Unlock,
} from "lucide-react";
import { Button } from "./ui/button";
import {
  confirm,
  DropdownContent,
  DropdownItem,
  DropdownMenu,
  DropdownSeparator,
  DropdownTrigger,
} from "./ui/overlay";
import { toast } from "./ui/toast";
import { api, errorMessage } from "../lib/api";
import { copyToClipboard, pollUrl } from "../lib/utils";
import { usePollsIndex } from "../store/polls.store";
import type { Poll, PollListItem, PollStatus } from "../lib/types";

type Target = Pick<PollListItem, "id" | "title" | "status" | "responseCount">;

/** All lifecycle mutations for a poll, with confirmation + toasts, in one place. */
export function usePollMutations(onChange: (patch: Partial<Poll> | null) => void) {
  const refreshIndex = usePollsIndex((s) => s.refresh);

  const run = async (fn: () => Promise<Poll | void>, success: string) => {
    try {
      const res = await fn();
      onChange(
        res ? { status: res.status, isClosed: res.isClosed, isPublished: res.isPublished } : null,
      );
      refreshIndex();
      toast.success(success);
      return true;
    } catch (err) {
      toast.error(errorMessage(err));
      return false;
    }
  };

  return {
    copyLink: async (id: string) => {
      const ok = await copyToClipboard(pollUrl(id));
      ok ? toast.success("Link copied", pollUrl(id)) : toast.error("Couldn't access clipboard");
    },
    publish: (p: Target) => run(() => api.polls.publish(p.id), "Poll is live"),
    close: async (p: Target) => {
      const ok = await confirm({
        title: "Close this poll?",
        description: "Respondents won't be able to vote anymore. You can reopen it later.",
        confirmLabel: "Close poll",
      });
      return ok && run(() => api.polls.close(p.id), "Poll closed");
    },
    reopen: (p: Target) => run(() => api.polls.reopen(p.id), "Poll reopened"),
    remove: async (p: Target) => {
      const ok = await confirm({
        title: `Delete “${p.title}”?`,
        description:
          p.responseCount > 0
            ? `This permanently deletes the poll and its ${p.responseCount} responses. This can't be undone.`
            : "This permanently deletes the poll. This can't be undone.",
        confirmLabel: "Delete poll",
        destructive: true,
      });
      return ok && run(() => api.polls.remove(p.id), "Poll deleted");
    },
  };
}

export function PollActionsMenu({
  poll,
  onChange,
  onDeleted,
  showAnalytics = true,
}: {
  poll: Target;
  onChange: (patch: Partial<Poll>) => void;
  onDeleted: () => void;
  showAnalytics?: boolean;
}) {
  const navigate = useNavigate();
  const m = usePollMutations((patch) => (patch ? onChange(patch) : onDeleted()));
  const status: PollStatus = poll.status;

  return (
    <DropdownMenu>
      <DropdownTrigger asChild>
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="Poll actions"
          onClick={(e) => e.stopPropagation()}
        >
          <MoreHorizontal />
        </Button>
      </DropdownTrigger>
      <DropdownContent className="w-52">
        {showAnalytics && (
          <DropdownItem onSelect={() => navigate(`/polls/${poll.id}/analytics`)}>
            <BarChart3 /> View analytics
          </DropdownItem>
        )}
        <DropdownItem onSelect={() => window.open(`/poll/${poll.id}`, "_blank", "noopener")}>
          <ExternalLink /> Open public page
        </DropdownItem>
        <DropdownItem onSelect={() => m.copyLink(poll.id)}>
          <Copy /> Copy link
        </DropdownItem>
        <DropdownSeparator />
        {status === "draft" && (
          <DropdownItem onSelect={() => m.publish(poll)}>
            <Rocket /> Publish
          </DropdownItem>
        )}
        {status === "live" && (
          <DropdownItem onSelect={() => m.close(poll)}>
            <Lock /> Close poll
          </DropdownItem>
        )}
        {status === "closed" && (
          <DropdownItem onSelect={() => m.reopen(poll)}>
            <Unlock /> Reopen
          </DropdownItem>
        )}
        <DropdownItem destructive onSelect={() => m.remove(poll)}>
          <Trash2 /> Delete
        </DropdownItem>
      </DropdownContent>
    </DropdownMenu>
  );
}
