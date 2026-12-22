import { Box, CircularProgress, useTheme } from "@mui/material";
import { alpha } from "@mui/material/styles";
import {
  DataGrid,
  type GridColDef,
  type DataGridProps,
  type GridValidRowModel,
} from "@mui/x-data-grid";
import { EmptyState } from "./base/EmptyState";

interface GenericDataTableProps<T extends GridValidRowModel> extends Omit<
  DataGridProps<T>,
  | "rows"
  | "columns"
  | "loading"
  | "autoHeight"
  | "hideFooter"
  | "pagination"
  | "pageSizeOptions"
  | "initialState"
> {
  rows: T[];
  columns: GridColDef<T>[];
  loading?: boolean;
  emptyMessage?: string;
  showPagination?: boolean;
  pageSizeOptions?: number[];
}

export function GenericDataTable<T extends GridValidRowModel>({
  rows,
  columns,
  loading = false,
  emptyMessage = "ยังไม่มีข้อมูล",
  showPagination = false,
  pageSizeOptions = [10, 25, 50],
  ...dataGridProps
}: GenericDataTableProps<T>) {
  const theme = useTheme();

  if (loading)
    return (
      <Box sx={{ display: "grid", minHeight: 180, placeItems: "center" }}>
        <CircularProgress size={28} />
      </Box>
    );
  if (!rows.length)
    return <EmptyState message={emptyMessage} sx={{ py: 4 }} />;
  return (
    <DataGrid
      rows={rows}
      columns={columns}
      disableRowSelectionOnClick
      autoHeight
      hideFooter={!showPagination}
      pagination={showPagination ? true : undefined}
      pageSizeOptions={pageSizeOptions}
      initialState={
        showPagination
          ? { pagination: { paginationModel: { page: 0, pageSize: pageSizeOptions[0] ?? 10 } } }
          : undefined
      }
      rowHeight={54}
      columnHeaderHeight={48}
      {...dataGridProps}
      sx={{
        border: 0,
        fontSize: "0.9rem",
        "& .MuiDataGrid-columnHeaders": {
          backgroundColor: alpha(theme.palette.primary.main, 0.055),
          fontSize: "0.875rem",
          fontWeight: 600,
          borderBottom: `1px solid ${theme.palette.divider}`,
        },
        "& .MuiDataGrid-columnHeader, & .MuiDataGrid-cell": {
          alignItems: "center",
        },
        "& .MuiDataGrid-columnHeaderTitle": {
          fontWeight: 600,
          lineHeight: 1.25,
          whiteSpace: "normal",
        },
        "& .MuiDataGrid-row:hover": {
          backgroundColor: alpha(theme.palette.primary.main, 0.025),
        },
        "& .MuiDataGrid-cell": {
          fontSize: "0.9rem",
          borderColor: theme.palette.divider,
        },
        "& .MuiDataGrid-cell[data-field='actions']": {
          justifyContent: "center",
        },
        "& .MuiDataGrid-cell[data-field='actions'] .MuiStack-root": {
          width: "100%",
          height: "100%",
          justifyContent: "center",
          alignItems: "center",
          whiteSpace: "nowrap",
        },
        "& .MuiDataGrid-footerContainer": {
          borderTop: `1px solid ${theme.palette.divider}`,
        },
      }}
    />
  );
}
