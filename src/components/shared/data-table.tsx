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
 * Horizontally scrollable table that handles loading, empty and error states itself.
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
        <Table>
          <TableHeader>
            <TableRow>
              {columns.map((c) => (
                <TableHead key={c.key} className="whitespace-nowrap">
                  {c.header}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {Array.from({ length: skeletonRows }).map((_, i) => (
              <TableRow key={i}>
                {columns.map((c) => (
                  <TableCell key={c.key} className="whitespace-nowrap">
                    <Skeleton className="h-5 w-24" />
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
    );
  }

  if (state === "empty" || data.length === 0) {
    return <Card className="p-0">{emptyState}</Card>;
  }

  return (
    <Card className="overflow-hidden p-0">
      <Table>
        <TableHeader>
          <TableRow className="bg-muted/50 hover:bg-muted/50">
            {columns.map((c) => (
              <TableHead key={c.key} className={cn("whitespace-nowrap", c.className)}>
                {c.header}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {data.map((row) => (
            <TableRow key={rowKey(row)}>
              {columns.map((c) => (
                <TableCell key={c.key} className={cn("whitespace-nowrap", c.className)}>
                  {c.cell(row)}
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Card>
  );
}

export { EmptyState };
