import { useGetEmployees } from "@workspace/api-client-react";
import { AppLayout } from "@/components/layout/app-layout";
import { DashboardHeader } from "@/components/shared/dashboard-header";
import { useEffect, useState } from "react";
import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  getPaginationRowModel,
  flexRender,
  type ColumnDef,
  type SortingState,
} from "@tanstack/react-table";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { formatCurrency, formatNumber } from "@/lib/formatters";
import type { Employee } from "@workspace/api-client-react/src/generated/api.schemas";
import { Download } from "lucide-react";
import { CSVLink } from "react-csv";

const columns: ColumnDef<Employee>[] = [
  { accessorKey: "employeeId", header: "Emp ID" },
  { accessorKey: "age", header: "Age" },
  { accessorKey: "gender", header: "Gender" },
  { accessorKey: "department", header: "Department" },
  { accessorKey: "jobRole", header: "Job Role" },
  { 
    accessorKey: "salary", 
    header: () => <div className="text-right">Salary</div>,
    cell: ({ row }) => <div className="text-right">{formatCurrency(row.original.salary)}</div> 
  },
  { accessorKey: "education", header: "Education" },
  { 
    accessorKey: "yearsAtCompany", 
    header: () => <div className="text-right">Tenure</div>,
    cell: ({ row }) => <div className="text-right">{row.original.yearsAtCompany}y</div> 
  },
  { 
    accessorKey: "satisfactionScore", 
    header: () => <div className="text-right">Sat / 5</div>,
    cell: ({ row }) => <div className="text-right">{row.original.satisfactionScore}</div> 
  },
  { 
    accessorKey: "performanceRating", 
    header: () => <div className="text-right">Perf / 5</div>,
    cell: ({ row }) => <div className="text-right">{row.original.performanceRating}</div> 
  },
  { 
    accessorKey: "attrition", 
    header: "Attrition",
    cell: ({ row }) => {
      const v = row.original.attrition;
      return <span className={`px-2 py-0.5 rounded text-xs font-medium ${v === 'Yes' ? 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200' : 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'}`}>{v}</span>;
    }
  },
  { accessorKey: "overtime", header: "Overtime" }
];

export default function Employees() {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [page, setPage] = useState(1);
  const [department, setDepartment] = useState<string>("all");
  const [attrition, setAttrition] = useState<string>("all");

  const queryParams: any = { page, pageSize: 20 };
  if (department !== "all") queryParams.department = department;
  if (attrition !== "all") queryParams.attrition = attrition;

  const { data, isLoading, isFetching, dataUpdatedAt } = useGetEmployees(queryParams);

  const loading = isLoading || isFetching;

  const table = useReactTable({
    data: data?.employees || [],
    columns,
    state: { sorting },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    manualPagination: true,
  });

  return (
    <AppLayout>
      <DashboardHeader 
        title="Employee Explorer" 
        subtitle="Search and filter individual employee records."
        loading={loading}
        dataUpdatedAt={dataUpdatedAt}
      />

      <Card className="shadcn-card mb-6">
        <CardContent className="p-4">
          <div className="flex flex-wrap items-end gap-3 mb-4">
            <div className="w-[200px]">
              <label className="text-[13px] mb-1 block text-muted-foreground">Department</label>
              <Select value={department} onValueChange={(v) => { setDepartment(v); setPage(1); }}>
                <SelectTrigger>
                  <SelectValue placeholder="All Departments" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Departments</SelectItem>
                  <SelectItem value="Sales">Sales</SelectItem>
                  <SelectItem value="Research & Development">R&D</SelectItem>
                  <SelectItem value="Human Resources">HR</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="w-[200px]">
              <label className="text-[13px] mb-1 block text-muted-foreground">Attrition</label>
              <Select value={attrition} onValueChange={(v) => { setAttrition(v); setPage(1); }}>
                <SelectTrigger>
                  <SelectValue placeholder="All Statuses" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  <SelectItem value="Yes">Yes (Departed)</SelectItem>
                  <SelectItem value="No">No (Current)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {data?.employees && data.employees.length > 0 && (
              <div className="ml-auto print:hidden">
                <CSVLink
                  data={data.employees}
                  filename="employees-export.csv"
                  className="flex items-center gap-2 px-3 h-10 border border-input rounded-md text-sm font-medium hover:bg-accent transition-colors"
                >
                  <Download className="w-4 h-4" />
                  Export Current Page
                </CSVLink>
              </div>
            )}
          </div>

          {loading && !data ? (
            <div className="space-y-2">
              <Skeleton className="h-10 w-full" />
              {[...Array(10)].map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}
            </div>
          ) : (
            <>
              <div className="rounded-md border border-border">
                <Table>
                  <TableHeader>
                    {table.getHeaderGroups().map((headerGroup) => (
                      <TableRow key={headerGroup.id}>
                        {headerGroup.headers.map((header) => (
                          <TableHead key={header.id} onClick={header.column.getToggleSortingHandler()} className="cursor-pointer select-none">
                            <div className="flex items-center gap-1">
                              {flexRender(header.column.columnDef.header, header.getContext())}
                              {{ asc: " ↑", desc: " ↓" }[header.column.getIsSorted() as string] ?? null}
                            </div>
                          </TableHead>
                        ))}
                      </TableRow>
                    ))}
                  </TableHeader>
                  <TableBody>
                    {table.getRowModel().rows.length > 0 ? (
                      table.getRowModel().rows.map((row) => (
                        <TableRow key={row.id}>
                          {row.getVisibleCells().map((cell) => (
                            <TableCell key={cell.id} className="py-2.5">
                              {flexRender(cell.column.columnDef.cell, cell.getContext())}
                            </TableCell>
                          ))}
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={columns.length} className="h-24 text-center text-muted-foreground">
                          No employees found matching criteria.
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>

              {data && (
                <div className="flex items-center justify-between mt-4">
                  <div className="text-sm text-muted-foreground">
                    Showing {((page - 1) * 20) + 1} to {Math.min(page * 20, data.total)} of {formatNumber(data.total, "standard")} results
                  </div>
                  <div className="flex items-center gap-2 print:hidden">
                    <Button 
                      variant="outline" 
                      size="sm" 
                      onClick={() => setPage(p => Math.max(1, p - 1))} 
                      disabled={page === 1}
                    >
                      Previous
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      onClick={() => setPage(p => p + 1)} 
                      disabled={page * 20 >= data.total}
                    >
                      Next
                    </Button>
                  </div>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>
    </AppLayout>
  );
}
