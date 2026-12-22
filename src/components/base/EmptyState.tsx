import { Box, Typography, type SxProps, type Theme } from "@mui/material";
import type { ReactNode } from "react";

interface EmptyStateProps {
  message: ReactNode;
  icon?: ReactNode;
  action?: ReactNode;
  sx?: SxProps<Theme>;
}

export function EmptyState({ message, icon, action, sx }: EmptyStateProps) {
  return (
    <Box
      sx={{
        py: 2.5,
        px: 2,
        textAlign: "center",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 1,
        ...sx,
      }}
    >
      {icon && (
        <Box sx={{ color: "text.secondary", opacity: 0.7, display: "flex" }}>
          {icon}
        </Box>
      )}
      <Typography variant="body2" color="text.secondary">
        {message}
      </Typography>
      {action}
    </Box>
  );
}
