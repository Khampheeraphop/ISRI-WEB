import { EngineeringOutlined } from "@mui/icons-material";
import { Box, Stack, Typography, useTheme } from "@mui/material";
import { alpha } from "@mui/material/styles";
import { MainCard } from "../../components/base/MainCard";
import type { DashboardSummary } from "./dashboardApi";

export function TechnicianWorkloadCard({
  data,
}: {
  data: DashboardSummary["technicianWorkload"];
}) {
  const theme = useTheme();

  return (
    <MainCard
      title={
        <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
          <EngineeringOutlined color="primary" fontSize="small" />
          <Typography variant="h6">ภาระงานของช่าง</Typography>
        </Stack>
      }
      subheader="งานมอบหมายตามเดือนที่เลือก · งานค้างและ PM ณ ปัจจุบัน"
      sx={{
        "& .MuiCardHeader-root": {
          px: { xs: 2, md: 2.5 },
          py: 1.75,
        },
      }}
      contentSx={{ p: 0 }}
    >
      {data.length ? (
        <Box
          sx={{
            maxHeight: 540,
            overflowY: "auto",
            "&::-webkit-scrollbar": { width: 6 },
            "&::-webkit-scrollbar-thumb": {
              bgcolor: "divider",
              borderRadius: 3,
            },
          }}
        >
          {data.map((item, index) => {
            const assignedTotal = Number(
              item.assignedCount ??
                (item as { activeCount?: number }).activeCount ??
                0,
            );
            const overdue = item.overdueCount ?? 0;
            const active = item.activeCount ?? 0;
            const pendingReview = item.pendingReviewCount ?? 0;
            const pmAssigned = item.pmAssignedCount ?? 0;
            const pmDue = item.pmDueCount ?? 0;

            return (
              <Box
                key={item.technicianId}
                sx={{
                  px: { xs: 2, md: 2.25 },
                  py: 1.35,
                  borderBottom: index === data.length - 1 ? 0 : 1,
                  borderColor: "divider",
                  transition: "background-color 0.15s ease",
                  "&:hover": {
                    bgcolor: alpha(theme.palette.primary.main, 0.025),
                  },
                }}
              >
                {/* Line 1: Name + Total Workload */}
                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: 1.25,
                  }}
                >
                  <Typography
                    variant="body2"
                    noWrap
                    sx={{
                      fontWeight: 700,
                      color: "text.primary",
                      fontSize: "0.92rem",
                      minWidth: 0,
                    }}
                  >
                    {item.technicianName}
                  </Typography>
                  <Box
                    sx={{
                      px: 1.1,
                      py: 0.2,
                      borderRadius: 1,
                      bgcolor: alpha(theme.palette.primary.main, 0.08),
                      color: "primary.main",
                      fontWeight: 700,
                      fontSize: "0.78rem",
                      fontVariantNumeric: "tabular-nums",
                      flexShrink: 0,
                    }}
                  >
                    {assignedTotal.toLocaleString("th-TH")} งาน
                  </Box>
                </Box>

                {item.primaryCount !== undefined && (
                  <Box sx={{ mt: 0.25 }}>
                    {/* Line 2: Main vs Support */}
                    <Typography
                      variant="caption"
                      color="text.secondary"
                      sx={{ display: "block", mb: 0.75, lineHeight: 1.35 }}
                    >
                      ช่างหลัก {item.primaryCount} · ช่างร่วม{" "}
                      {item.supportCount ?? 0} งาน
                    </Typography>

                    {/* Line 3: Compact Status Badges */}
                    <Box
                      sx={{
                        display: "flex",
                        flexWrap: "wrap",
                        alignItems: "center",
                        gap: 0.625,
                      }}
                    >
                      <Box
                        sx={{
                          fontSize: "0.72rem",
                          lineHeight: 1.3,
                          px: 0.875,
                          py: 0.25,
                          borderRadius: 1,
                          fontWeight: 500,
                          bgcolor:
                            active > 0
                              ? alpha(theme.palette.text.secondary, 0.1)
                              : "transparent",
                          color: active > 0 ? "text.primary" : "text.secondary",
                          border: active > 0 ? "none" : "1px solid",
                          borderColor: "divider",
                          fontVariantNumeric: "tabular-nums",
                        }}
                      >
                        ค้าง {active}
                      </Box>

                      <Box
                        sx={{
                          fontSize: "0.72rem",
                          lineHeight: 1.3,
                          px: 0.875,
                          py: 0.25,
                          borderRadius: 1,
                          fontWeight: overdue > 0 ? 700 : 500,
                          bgcolor:
                            overdue > 0
                              ? alpha(theme.palette.error.main, 0.1)
                              : "transparent",
                          color: overdue > 0 ? "error.main" : "text.secondary",
                          border: overdue > 0 ? "none" : "1px solid",
                          borderColor: "divider",
                          fontVariantNumeric: "tabular-nums",
                        }}
                      >
                        เกิน SLA {overdue}
                      </Box>

                      <Box
                        sx={{
                          fontSize: "0.72rem",
                          lineHeight: 1.3,
                          px: 0.875,
                          py: 0.25,
                          borderRadius: 1,
                          fontWeight: pendingReview > 0 ? 600 : 500,
                          bgcolor:
                            pendingReview > 0
                              ? alpha(theme.palette.warning.main, 0.12)
                              : "transparent",
                          color:
                            pendingReview > 0
                              ? "warning.main"
                              : "text.secondary",
                          border: pendingReview > 0 ? "none" : "1px solid",
                          borderColor: "divider",
                          fontVariantNumeric: "tabular-nums",
                        }}
                      >
                        รอตรวจรับ {pendingReview}
                      </Box>

                      <Box
                        sx={{
                          fontSize: "0.72rem",
                          lineHeight: 1.3,
                          px: 0.875,
                          py: 0.25,
                          borderRadius: 1,
                          fontWeight: pmDue > 0 ? 600 : 500,
                          bgcolor:
                            pmDue > 0
                              ? alpha(theme.palette.warning.main, 0.08)
                              : "transparent",
                          color: pmDue > 0 ? "warning.main" : "text.secondary",
                          border: pmDue > 0 ? "none" : "1px solid",
                          borderColor: "divider",
                          fontVariantNumeric: "tabular-nums",
                        }}
                      >
                        PM {pmAssigned} แผน · ติดตาม {pmDue}
                      </Box>
                    </Box>
                  </Box>
                )}
              </Box>
            );
          })}
        </Box>
      ) : (
        <Typography color="text.secondary" sx={{ p: 2.5 }}>
          ยังไม่มีช่างที่ได้รับอนุมัติในระบบ
        </Typography>
      )}
    </MainCard>
  );
}
