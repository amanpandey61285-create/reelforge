import { SortOrder } from "@/backend";
import { Layout } from "@/components/Layout";
import { TemplateCard, TemplateCardSkeleton } from "@/components/TemplateCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useSearchTemplates } from "@/hooks/use-backend";
import { CATEGORY_META, SORT_OPTIONS } from "@/lib/constants";
import type { Category, SearchFilter } from "@/lib/types";
import { cn } from "@/lib/utils";
import { useNavigate, useSearch } from "@tanstack/react-router";
import { Search, SlidersHorizontal, Sparkles, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useState } from "react";

const ALL_CATEGORY = "__all__" as const;
type CategoryFilter = Category | typeof ALL_CATEGORY;

function useDebounced<T>(value: T, delay: number): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(id);
  }, [value, delay]);
  return debounced;
}

export default function BrowsePage() {
  const navigate = useNavigate();
  // read URL search params (TanStack Router)
  const search = useSearch({ strict: false }) as {
    category?: string;
    sort?: string;
    q?: string;
  };

  const [searchInput, setSearchInput] = useState(search.q ?? "");
  const [category, setCategory] = useState<CategoryFilter>(
    (search.category as CategoryFilter) ?? ALL_CATEGORY,
  );
  const [sort, setSort] = useState<SortOrder>(
    (search.sort as SortOrder) ?? SortOrder.Trending,
  );

  const debouncedSearch = useDebounced(searchInput, 300);

  // Sync state → URL
  useEffect(() => {
    navigate({
      to: "/browse",
      search: {
        ...(debouncedSearch ? { q: debouncedSearch } : {}),
        ...(category !== ALL_CATEGORY ? { category } : {}),
        ...(sort !== SortOrder.Trending ? { sort } : {}),
      },
      replace: true,
    } as Parameters<typeof navigate>[0]);
  }, [debouncedSearch, category, sort, navigate]);

  const filter: SearchFilter = {
    sortOrder: sort,
    ...(category !== ALL_CATEGORY ? { category: category as Category } : {}),
    ...(debouncedSearch ? { keyword: debouncedSearch } : {}),
  };

  const { data: templates, isLoading } = useSearchTemplates(filter);
  const count = templates?.length ?? 0;

  const handleClearFilters = useCallback(() => {
    setSearchInput("");
    setCategory(ALL_CATEGORY);
    setSort(SortOrder.Trending);
  }, []);

  const hasActiveFilters =
    searchInput !== "" ||
    category !== ALL_CATEGORY ||
    sort !== SortOrder.Trending;

  return (
    <Layout>
      <div data-ocid="browse.page" className="min-h-screen">
        {/* Page header */}
        <div className="bg-card border-b border-border/50 py-10 px-4">
          <div className="max-w-7xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: -16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="flex flex-col md:flex-row md:items-end gap-4 justify-between"
            >
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <Sparkles className="h-5 w-5 text-primary" />
                  <span className="text-xs font-body tracking-widest uppercase text-primary font-semibold">
                    Template Library
                  </span>
                </div>
                <h1 className="text-3xl md:text-4xl font-display font-bold gradient-text">
                  Browse Templates
                </h1>
                <p className="text-muted-foreground mt-1 text-sm">
                  Discover thousands of premium editing assets for every
                  platform.
                </p>
              </div>
              {!isLoading && (
                <p
                  data-ocid="browse.results_count"
                  className="text-sm text-muted-foreground shrink-0"
                >
                  Showing{" "}
                  <span className="text-foreground font-semibold">{count}</span>{" "}
                  {count === 1 ? "template" : "templates"}
                </p>
              )}
            </motion.div>

            {/* Search bar */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.1 }}
              className="relative mt-6"
            >
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
              <Input
                data-ocid="browse.search_input"
                type="search"
                placeholder="Search motion graphics, transitions, presets…"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                className="pl-11 pr-10 h-12 bg-card border-border/60 rounded-xl text-foreground placeholder:text-muted-foreground focus:border-primary/60 focus:ring-primary/30 transition-smooth text-sm"
              />
              {searchInput && (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={() => setSearchInput("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </motion.div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 py-8">
          {/* Filter bar */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.4, delay: 0.15 }}
            className="flex flex-col gap-4 mb-8"
          >
            {/* Sort + filter controls */}
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2 text-muted-foreground">
                <SlidersHorizontal className="h-4 w-4" />
                <span className="text-xs font-semibold uppercase tracking-wider">
                  Filters
                </span>
              </div>

              <Select
                value={sort}
                onValueChange={(v) => setSort(v as SortOrder)}
              >
                <SelectTrigger
                  data-ocid="browse.sort.select"
                  className="w-40 h-9 bg-card border-border/60 rounded-lg text-sm"
                >
                  <SelectValue placeholder="Sort by" />
                </SelectTrigger>
                <SelectContent className="bg-card border-border/60">
                  {SORT_OPTIONS.map((opt) => (
                    <SelectItem
                      key={opt.value}
                      value={opt.value}
                      className="text-sm"
                    >
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select
                value={category}
                onValueChange={(v) => setCategory(v as CategoryFilter)}
              >
                <SelectTrigger
                  data-ocid="browse.category.select"
                  className="w-48 h-9 bg-card border-border/60 rounded-lg text-sm"
                >
                  <SelectValue placeholder="All Categories" />
                </SelectTrigger>
                <SelectContent className="bg-card border-border/60 max-h-72">
                  <SelectItem value={ALL_CATEGORY} className="text-sm">
                    All Categories
                  </SelectItem>
                  {CATEGORY_META.map((c) => (
                    <SelectItem key={c.key} value={c.key} className="text-sm">
                      <span className="mr-1">{c.icon}</span> {c.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {hasActiveFilters && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  data-ocid="browse.clear_filters_button"
                  onClick={handleClearFilters}
                  className="h-9 text-muted-foreground hover:text-foreground gap-1.5"
                >
                  <X className="h-3.5 w-3.5" />
                  Clear filters
                </Button>
              )}
            </div>

            {/* Category quick-filter chips */}
            <div
              data-ocid="browse.category_chips"
              className="flex gap-2 overflow-x-auto pb-1 scrollbar-thin scroll-smooth"
              style={{ scrollbarWidth: "none" }}
            >
              <button
                type="button"
                onClick={() => setCategory(ALL_CATEGORY)}
                data-ocid="browse.category_chip.all"
                className={cn(
                  "shrink-0 px-4 py-1.5 rounded-full text-xs font-semibold border transition-smooth",
                  category === ALL_CATEGORY
                    ? "bg-primary text-primary-foreground border-primary shadow-[0_0_12px_rgba(0,212,255,0.4)]"
                    : "glass text-muted-foreground hover:text-foreground hover:border-primary/50",
                )}
              >
                ✨ All
              </button>
              {CATEGORY_META.map((c) => (
                <button
                  key={c.key}
                  type="button"
                  onClick={() => setCategory(c.key)}
                  data-ocid={`browse.category_chip.${c.key.toLowerCase()}`}
                  className={cn(
                    "shrink-0 px-4 py-1.5 rounded-full text-xs font-semibold border transition-smooth whitespace-nowrap",
                    category === c.key
                      ? "text-background font-bold"
                      : "glass text-muted-foreground hover:text-foreground",
                  )}
                  style={
                    category === c.key
                      ? {
                          background: c.color,
                          borderColor: c.color,
                          boxShadow: `0 0 14px ${c.color}60`,
                        }
                      : { borderColor: `${c.color}30` }
                  }
                >
                  {c.icon} {c.label}
                </button>
              ))}
            </div>
          </motion.div>

          {/* Template grid */}
          <AnimatePresence mode="wait">
            {isLoading ? (
              <motion.div
                key="loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25 }}
                data-ocid="browse.loading_state"
                className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4"
              >
                {Array.from({ length: 12 }).map((_, i) => (
                  // biome-ignore lint/suspicious/noArrayIndexKey: skeleton
                  <TemplateCardSkeleton key={i} />
                ))}
              </motion.div>
            ) : !templates || templates.length === 0 ? (
              <motion.div
                key="empty"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
                data-ocid="browse.empty_state"
                className="flex flex-col items-center justify-center py-28 text-center"
              >
                <div className="relative mb-6">
                  <div className="h-20 w-20 rounded-2xl glass flex items-center justify-center text-4xl">
                    🔍
                  </div>
                  <div className="absolute -inset-2 rounded-3xl bg-primary/10 blur-xl" />
                </div>
                <h3 className="font-display font-bold text-xl text-foreground mb-2">
                  No templates found
                </h3>
                <p className="text-muted-foreground text-sm max-w-sm">
                  Try adjusting your search or filters. New templates are added
                  daily.
                </p>
                {hasActiveFilters && (
                  <Button
                    type="button"
                    variant="outline"
                    className="mt-6 border-primary/40 text-primary hover:bg-primary/10"
                    onClick={handleClearFilters}
                    data-ocid="browse.empty_clear_button"
                  >
                    Clear all filters
                  </Button>
                )}
              </motion.div>
            ) : (
              <motion.div
                key={`grid-${category}-${sort}-${debouncedSearch}`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
                data-ocid="browse.template_grid"
                className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4"
              >
                {templates.map((t, i) => (
                  <TemplateCard key={t.id.toString()} template={t} index={i} />
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </Layout>
  );
}
