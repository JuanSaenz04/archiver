import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Search } from "lucide-react";
import { ArchiveViewer } from "@/components/archive-viewer";
import { ArchiveTimeline } from "@/components/archive-timeline";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { timelineArchivesQueryOptions } from "@/lib/queries";
export const Route = createFileRoute("/timeline")({
  component: Timeline,
});
function Timeline() {
  const [range, setRange] = useState(() => {
    const end = new Date();
    end.setHours(23, 59, 59, 999);
    const start = new Date(end);
    start.setDate(start.getDate() - 7);
    start.setHours(0, 0, 0, 0);
    return { start, end };
  });
  const { data = [], error } = useQuery(
    timelineArchivesQueryOptions(range.start, range.end),
  );
  const archives = useMemo(
    () =>
      [...data].sort(
        (a, b) => +new Date(a.created_at) - +new Date(b.created_at),
      ),
    [data],
  );
  const [query, setQuery] = useState("");
  const [submitted, setSubmitted] = useState("");
  const [selected, setSelected] = useState("");
  const matches = useMemo(
    () =>
      archives.filter(
        (a) =>
          !submitted ||
          a.source_url.toLowerCase().includes(submitted.toLowerCase()),
      ),
    [archives, submitted],
  );
  return (
    <div className="flex h-full min-h-0 flex-col overflow-y-auto">
      <div className="mx-auto w-full max-w-6xl p-(--content-gutter)">
        <header className="mb-4">
          <p className="text-sm font-semibold tracking-[.16em] text-primary uppercase">
            Capture history
          </p>
          <h1 className="mt-1 text-3xl font-semibold">Timeline</h1>
        </header>
        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            setSubmitted(query);
          }}
        >
          <Input
            aria-label="Search captures by URL"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter by source URL"
          />
          <Button type="submit">
            <Search className="size-4" />
            Search
          </Button>
        </form>
        <p className="mt-2 text-sm text-muted-foreground" aria-live="polite">
          {matches.length} capture{matches.length === 1 ? "" : "s"} found
        </p>
        {error && (
          <p role="alert" className="mt-3 text-sm text-destructive">
            {error.message}
          </p>
        )}
      </div>
      <div className="mx-auto flex min-h-0 w-full max-w-6xl flex-1 flex-col gap-3 px-(--content-gutter) pb-3">
        <div className="min-h-[clamp(22rem,58dvh,42rem)] flex-1">
          <ArchiveViewer archive={archives.find((a) => a.id === selected)} />
        </div>
        <ArchiveTimeline
          archives={matches}
          selectedArchive={selected}
          rangeStart={range.start}
          rangeEnd={range.end}
          onSelect={setSelected}
          onRangeChange={(start, end) => setRange({ start, end })}
        />
      </div>
    </div>
  );
}
