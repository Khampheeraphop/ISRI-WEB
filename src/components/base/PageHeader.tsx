import { Box, Stack, Typography } from "@mui/material";
import type { ReactNode } from "react";

interface PageHeaderProps {
  eyebrow?: ReactNode;
  title: ReactNode;
  subtitle?: ReactNode;
  actions?: ReactNode;
}

export function PageHeader({
  eyebrow,
  title,
  subtitle,
  actions,
}: PageHeaderProps) {
  return (
    <Box
      sx={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: { xs: "flex-start", md: "center" },
        flexDirection: { xs: "column", md: "row" },
        gap: 2,
      }}
    >
      <Box sx={{ minWidth: 0 }}>
        {eyebrow && (
          <Typography
            variant="caption"
            sx={{
              fontWeight: 600,
              letterSpacing: "0.06em",
              color: "primary.main",
              textTransform: "uppercase",
              display: "block",
              mb: 0.25,
            }}
          >
            {eyebrow}
          </Typography>
        )}
        <Typography variant="h3" sx={{ fontWeight: 700, lineHeight: 1.25 }}>
          {title}
        </Typography>
        {subtitle && (
          <Box sx={{ mt: 0.5 }}>{subtitle}</Box>
        )}
      </Box>
      {actions && (
        <Stack
          direction="row"
          spacing={1.25}
          useFlexGap
          sx={{
            flexWrap: "wrap",
            alignItems: "center",
            alignSelf: { xs: "stretch", sm: "auto" },
            flexShrink: 0,
          }}
        >
          {actions}
        </Stack>
      )}
    </Box>
  );
}
