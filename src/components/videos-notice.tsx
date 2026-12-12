import { ClapperboardIcon } from "lucide-react";
import { videosNoticeText } from "@/lib/solution-links";
import { cn } from "@/lib/utils";

/** The one wording about how many solution videos exist so far. */
export function VideosNotice({ className }: { className?: string }) {
  return (
    <p className={cn("grid grid-cols-[auto_minmax(0,1fr)] gap-3 rounded-2xl border border-border bg-card p-4 text-sm", className)}>
      <ClapperboardIcon className="mt-0.5 size-5 text-muted-foreground" />
      <span>{videosNoticeText()}</span>
    </p>
  );
}
