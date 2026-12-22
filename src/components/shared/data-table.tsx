"use client";

import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Card } from "@/components/ui/card";
import { EmptyState, ErrorState } from "@/components/shared/states";
import type { ViewState } from "@/lib/types";
import { cn } from "@/lib/utils";

export interface Column<T> {
  key: string;
  header: string;
  cell: (row: T) => React.ReactNode;
  className?: string;
  /** Hide this column in the stacked mobile card. */
  hideOnMobile?: boolean;
}

interface DataTableProps<T> {
  columns: Column<T>[];
  data: T[];
  rowKey: (row: T) => string;
  state: ViewState;
  onRetry?: () => void;
  errorMessage?: string;
  emptyState: React.ReactNode; // usually <EmptyState .../>
  skeletonRows?: number;
}

/**
 * Table that handles loading, empty and error states itself.
 * At md and up it is a normal table, below md every row becomes a stacked card.
 */
export function DataTable<T>({
  columns,
  data,
  rowKey,
  state,
  onRetry,
  errorMessage,
  emptyState,
  skeletonRows = 5,
}: DataTableProps<T>) {
  if (state === "error") return <ErrorState message={errorMessage} onRetry={onRetry} />;

  if (state === "loading") {
    return (
      <Card className="overflow-hidden p-0" aria-busy="true" aria-label="Loading">
        <div className="hidden md:block">
          <Table>
            <TableHeader>
              <TableRow>
                {columns.map((c) => (
                  <TableHead key={c.key}>{c.header}</TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {Array.from({ length: skeletonRows }).map((_, i) => (
                <TableRow key={i}>
                  {columns.map((c) => (
                    <TableCell key={c.key}>
                      <Skeleton className="h-5 w-full max-w-[140px]" />
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
        <div className="divide-y md:hidden">
          {Array.from({ length: Math.min(skeletonRows, 4) }).map((_, i) => (
            <div key={i} className="space-y-3 p-4">
              <Skeleton className="h-5 w-2/3" />
              <Skeleton className="h-4 w-1/2" />
              <Skeleton className="h-4 w-1/3" />
            </div>
          ))}
        </div>
      </Card>
    );
  }

  if (state === "empty" || data.length === 0) {
    return <Card className="p-0">{emptyState}</Card>;
  }

  return (
    <Card className="overflow-hidden p-0">
      <div className="hidden md:block">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/50 hover:bg-muted/50">
              {columns.map((c) => (
                <TableHead key={c.key} className={c.className}>
                  {c.header}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((row) => (
              <TableRow key={rowKey(row)}>
                {columns.map((c) => (
                  <TableCell key={c.key} className={c.className}>
                    {c.cell(row)}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      <ul className="divide-y md:hidden">
        {data.map((row) => (
          <li key={rowKey(row)} className="space-y-2 p-4">
            {columns
              .filter((c) => !c.hideOnMobile)
              .map((c, i) => (
                <div key={c.key} className={cn("flex items-start justify-between gap-3 text-sm", i === 0 && "font-medium")}>
                  {i > 0 && <span className="shrink-0 text-muted-foreground">{c.header}</span>}
                  <div className={cn("min-w-0", i > 0 && "text-right")}>{c.cell(row)}</div>
                </div>
              ))}
          </li>
        ))}
      </ul>
    </Card>
  );
}

export { EmptyState };
