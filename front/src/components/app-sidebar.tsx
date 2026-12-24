import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { Archive } from "@/models/archive";
import { File, RefreshCw, Info, Search, Filter, X, Tag } from "lucide-react";
import { useState, useMemo, type Dispatch, type SetStateAction } from "react";
import { ArchiveDetailsDialog } from "./archive-details-dialog";
import { cn } from "@/lib/utils";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

interface Props {
  onArchiveSelected: Dispatch<SetStateAction<string>>;
  selectedArchive: string;
  archives: Archive[];
  loading: boolean;
  onRefresh: () => Promise<void>;
}

export function AppSidebar({
  onArchiveSelected,
  selectedArchive,
  archives,
  loading,
  onRefresh,
}: Props) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTags, setSelectedTags] = useState<string[]>([]);

  // Dialog state
  const [detailArchive, setDetailArchive] = useState<Archive | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const allTags = useMemo(() => {
    const tags = new Set<string>();
    archives.forEach((a) => a.tags?.forEach((t) => tags.add(t)));
    return Array.from(tags).sort((a, b) => a.localeCompare(b));
  }, [archives]);

  const filteredArchives = useMemo(() => {
    return archives.filter((archive) => {
      // Search text match (name, description, tags)
      const searchLower = searchQuery.toLowerCase();
      const matchesSearch =
        !searchQuery ||
        archive.name.toLowerCase().includes(searchLower) ||
        archive.description?.toLowerCase().includes(searchLower) ||
        archive.tags?.some((tag) => tag.toLowerCase().includes(searchLower));

      // Tag filter match (AND semantics)
      const matchesTags =
        selectedTags.length === 0 ||
        selectedTags.every((tag) => archive.tags?.includes(tag));

      return matchesSearch && matchesTags;
    });
  }, [archives, searchQuery, selectedTags]);

  const handleArchiveDeleted = (archiveId: string) => {
    if (selectedArchive === archiveId) {
      onArchiveSelected("");
    }
  };

  const handleArchiveUpdated = (updatedArchive: Archive) => {
    if (detailArchive?.id === updatedArchive.id) {
      setDetailArchive(updatedArchive);
    }
  };

  const toggleTag = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag],
    );
  };

  const clearFilters = () => {
    setSearchQuery("");
    setSelectedTags([]);
  };

  return (
    <Sidebar className="absolute h-full border-r">
      <SidebarHeader>
        <div className="flex items-center justify-between px-4 pt-4 pb-2">
          <h2 className="text-xl font-bold tracking-tight">Archives</h2>
          <div className="flex items-center gap-1">
            {(searchQuery || selectedTags.length > 0) && (
              <Button
                variant="ghost"
                size="icon"
                className="size-8"
                onClick={clearFilters}
                aria-label="Clear filters"
              >
                <X className="size-4" />
              </Button>
            )}
            <Button
              variant="ghost"
              size="icon"
              className="size-8"
              onClick={() => void onRefresh()}
              disabled={loading}
              aria-label="Refresh archives"
            >
              <RefreshCw className={cn("size-4", loading && "animate-spin")} />
            </Button>
          </div>
        </div>

        <div className="space-y-2 px-4 pb-4">
          <div className="flex items-center gap-2">
            <div className="group relative flex-1">
              <Search className="absolute top-2.5 left-2.5 size-4 text-muted-foreground transition-colors group-focus-within:text-primary" />
              <Input
                placeholder="Search archives..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="h-9 border-none bg-muted/50 pl-9 text-sm focus-visible:ring-1 focus-visible:ring-ring"
              />
            </div>

            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  className={cn(
                    "h-9 gap-1 px-3 text-xs",
                    selectedTags.length > 0 &&
                      "border-primary/20 bg-primary/10",
                  )}
                >
                  <Filter className="size-3" />
                  Tags
                  {selectedTags.length > 0 && (
                    <Badge
                      variant="secondary"
                      className="ml-1 h-4 bg-primary px-1 text-[10px] text-primary-foreground hover:bg-primary/90"
                    >
                      {selectedTags.length}
                    </Badge>
                  )}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-56 p-2" align="end">
                <div className="space-y-2">
                  <div className="px-2 py-1 text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                    Filter by Tags
                  </div>
                  <div className="max-h-60 space-y-1 overflow-y-auto pr-1">
                    {allTags.length > 0 ? (
                      allTags.map((tag) => (
                        <button
                          key={tag}
                          onClick={() => toggleTag(tag)}
                          className={cn(
                            "flex w-full items-center justify-between rounded-md px-2 py-1.5 text-sm transition-colors",
                            selectedTags.includes(tag)
                              ? "bg-primary text-primary-foreground"
                              : "hover:bg-muted",
                          )}
                        >
                          <div className="flex items-center gap-2">
                            <Tag className="size-3" />
                            <span>{tag}</span>
                          </div>
                          {selectedTags.includes(tag) && (
                            <X className="size-3" />
                          )}
                        </button>
                      ))
                    ) : (
                      <div className="px-2 py-4 text-center text-xs text-muted-foreground">
                        No tags found
                      </div>
                    )}
                  </div>
                  {selectedTags.length > 0 && (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-8 w-full text-xs text-destructive hover:bg-destructive/10 hover:text-destructive"
                      onClick={() => setSelectedTags([])}
                    >
                      Clear selected
                    </Button>
                  )}
                </div>
              </PopoverContent>
            </Popover>
          </div>

          {selectedTags.length > 0 && (
            <div className="no-scrollbar flex items-center gap-2 overflow-x-auto py-1">
              {selectedTags.map((tag) => (
                <Badge
                  key={tag}
                  variant="secondary"
                  className="h-6 gap-1 border-primary/20 bg-primary/10 pr-1 pl-2 text-[11px] whitespace-nowrap text-primary"
                >
                  {tag}
                  <button
                    onClick={() => toggleTag(tag)}
                    className="rounded-full p-0.5 hover:bg-primary/20"
                    aria-label={`Remove ${tag} filter`}
                  >
                    <X className="size-3" />
                  </button>
                </Badge>
              ))}
            </div>
          )}
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel className="px-4">Archive List</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu className="px-2">
              {!loading ? (
                filteredArchives.length > 0 ? (
                  filteredArchives.map((archive) => (
                    <SidebarMenuItem key={archive.id}>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <SidebarMenuButton
                            isActive={selectedArchive === archive.id}
                            onClick={() => {
                              onArchiveSelected(archive.id);
                            }}
                            className="group/btn data-[active=true]:bg-primary/10 data-[active=true]:text-primary"
                          >
                            <File
                              className={cn(
                                "size-4",
                                selectedArchive === archive.id &&
                                  "text-primary",
                              )}
                            />
                            <span className="truncate font-medium">
                              {archive.name.replace(".wacz", "")}
                            </span>
                          </SidebarMenuButton>
                        </TooltipTrigger>
                        <TooltipContent side="right">
                          {archive.name.replace(".wacz", "")}
                        </TooltipContent>
                      </Tooltip>
                      <SidebarMenuAction
                        showOnHover
                        onClick={() => {
                          setDetailArchive(archive);
                          setIsDialogOpen(true);
                        }}
                        aria-label={`Details for ${archive.name}`}
                      >
                        <Info className="size-4" />
                      </SidebarMenuAction>
                    </SidebarMenuItem>
                  ))
                ) : (
                  <div className="px-4 py-8 text-center">
                    <div className="text-sm font-medium text-muted-foreground">
                      No archives found
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground/70">
                      Try adjusting your filters
                    </p>
                  </div>
                )
              ) : (
                <div className="space-y-4 px-4 py-8">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <div
                      key={i}
                      className="flex animate-pulse items-center gap-2"
                    >
                      <div className="size-4 rounded bg-muted" />
                      <div className="h-4 w-full rounded bg-muted" />
                    </div>
                  ))}
                </div>
              )}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter />

      <ArchiveDetailsDialog
        archive={detailArchive}
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        onDeleted={handleArchiveDeleted}
        onUpdated={handleArchiveUpdated}
      />
    </Sidebar>
  );
}
