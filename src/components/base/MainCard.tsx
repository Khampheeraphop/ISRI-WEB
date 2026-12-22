import {
  Card,
  CardActions,
  CardContent,
  CardHeader,
  Divider,
  type CardProps,
} from "@mui/material";
import type { ReactNode } from "react";

export interface MainCardProps extends Omit<CardProps, "title"> {
  title?: ReactNode;
  subheader?: ReactNode;
  action?: ReactNode;
  footer?: ReactNode;
  contentSx?: CardProps["sx"];
  children: ReactNode;
}

export function MainCard({
  title,
  subheader,
  action,
  footer,
  contentSx,
  children,
  sx,
  ...cardProps
}: MainCardProps) {
  return (
    <Card
      {...cardProps}
      sx={{
        border: 1,
        borderColor: "divider",
        overflow: "visible",
        ...sx,
      }}
    >
      {title && (
        <>
          <CardHeader
            title={title}
            subheader={subheader}
            action={action}
            slotProps={{
              title: { component: "div" },
              subheader: { component: "div" },
            }}
            sx={{
              px: { xs: 2, md: 2.75 },
              py: 1.75,
              "& .MuiCardHeader-action": { m: 0, alignSelf: "center" },
            }}
          />
          <Divider />
        </>
      )}
      <CardContent sx={{ p: { xs: 2, md: 2.5 }, ...contentSx }}>
        {children}
      </CardContent>
      {footer && (
        <>
          <Divider />
          <CardActions sx={{ px: { xs: 2, md: 2.75 }, py: 1.5 }}>
            {footer}
          </CardActions>
        </>
      )}
    </Card>
  );
}
