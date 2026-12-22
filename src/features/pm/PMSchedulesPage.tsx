import {
  AccessTimeOutlined,
  AddOutlined,
  AssignmentTurnedInOutlined,
  BuildOutlined,
  CalendarMonthOutlined,
  DescriptionOutlined,
  EngineeringOutlined,
  EventRepeatOutlined,
  HistoryOutlined,
  LocationOnOutlined,
  PersonOutlined,
  WarningAmberOutlined,
} from "@mui/icons-material";
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Stack,
  Typography,
  useTheme,
} from "@mui/material";
import { alpha } from "@mui/material/styles";
import { useQuery } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { EmptyState } from "../../components/base/EmptyState";
import { MainCard } from "../../components/base/MainCard";
import { PageHeader } from "../../components/base/PageHeader";
import { useAuth } from "../../hooks/useAuth";
import { formatPMDate, getPMDueDetail } from "./pm.constants";
import { getPMSchedules } from "./pmApi";

const statusLabels = {
  draft: "ฉบับร่าง",
  active: "กำลังใช้งาน",
  paused: "พักชั่วคราว",
  completed: "สิ้นสุดแล้ว",
  cancelled: "ยกเลิกแผน",
} as const;

const statusColors = {
  draft: "default",
  active: "success",
  paused: "warning",
  completed: "info",
  cancelled: "default",
} as const;

function OverviewTile({
  icon,
  label,
  value,
  tone = "primary",
}: {
  icon: ReactNode;
  label: string;
  value: number;
  tone?: "primary" | "warning" | "success";
}) {
  const theme = useTheme();
  const accent = theme.palette[tone].main;

  return (
    <MainCard
      contentSx={{
        px: 2.25,
        py: 1.5,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 1.5,
      }}
      sx={{
        borderLeft: "4px solid",
        borderLeftColor: accent,
      }}
    >
      <Box sx={{ minWidth: 0 }}>
        <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500 }}>
          {label}
        </Typography>
        <Typography
          variant="h4"
          sx={{
            mt: 0.25,
            fontWeight: 700,
            color: tone === "warning" && value > 0 ? "warning.main" : "text.primary",
            lineHeight: 1.2,
            fontVariantNumeric: "tabular-nums",
          }}
        >
          {value.toLocaleString("th-TH")} แผน
        </Typography>
      </Box>
      <Box
        sx={{
          width: 40,
          height: 40,
          display: "grid",
          placeItems: "center",
          flexShrink: 0,
          borderRadius: 1.75,
          color: accent,
          bgcolor: alpha(accent, 0.1),
        }}
      >
        {icon}
      </Box>
    </MainCard>
  );
}

function DateItem({
  icon,
  label,
  value,
}: {
  icon: ReactNode;
  label: string;
  value: string;
}) {
  return (
    <Box sx={{ minWidth: 0 }}>
      <Stack direction="row" spacing={0.5} sx={{ alignItems: "center", color: "text.secondary" }}>
        {icon}
        <Typography variant="caption" noWrap sx={{ fontSize: "0.72rem" }}>
          {label}
        </Typography>
      </Stack>
      <Typography
        variant="body2"
        sx={{
          mt: 0.25,
          fontWeight: 600,
          fontSize: "0.84rem",
          lineHeight: 1.35,
          fontVariantNumeric: "tabular-nums",
          color: "text.primary",
        }}
      >
        {value}
      </Typography>
    </Box>
  );
}

export function PMSchedulesPage() {
  const theme = useTheme();
  const { profile } = useAuth();
  const schedules = useQuery({
    queryKey: ["pm-schedules"],
    queryFn: getPMSchedules,
  });
  const isAdmin = profile?.role === "admin";
  const isTechnician = profile?.role === "technician";
  const items = schedules.data ?? [];
  const activeCount = items.filter((schedule) => schedule.status === "active").length;
  const attentionCount = items.filter((schedule) => {
    const due = getPMDueDetail(schedule);
    return schedule.status === "active" && (due.color === "warning" || due.color === "error");
  }).length;
  const unassignedCount = items.filter(
    (schedule) => schedule.status === "active" && !schedule.assignedTechnicianId,
  ).length;
  const orderedItems = [...items].sort((left, right) => {
    const attentionOrder = { error: 0, warning: 1, success: 2 } as const;
    const leftDue = getPMDueDetail(left);
    const rightDue = getPMDueDetail(right);
    const leftPriority = left.status === "active" ? attentionOrder[leftDue.color] : 3;
    const rightPriority = right.status === "active" ? attentionOrder[rightDue.color] : 3;
    return leftPriority - rightPriority || Date.parse(left.nextDueAt) - Date.parse(right.nextDueAt);
  });

  if (schedules.isLoading)
    return (
      <Box sx={{ minHeight: 320, display: "grid", placeItems: "center" }}>
        <CircularProgress />
      </Box>
    );

  return (
    <Stack spacing={2.5} sx={{ maxWidth: 1440, mx: "auto", width: "100%" }}>
      <PageHeader
        eyebrow="บำรุงรักษาเชิงป้องกัน"
        title="แผนบำรุงรักษาเชิงป้องกัน"
        subtitle={
          <Typography variant="body2" color="text.secondary">
            ติดตามกำหนดการ ผู้รับผิดชอบ และผลการทำ PM ในที่เดียว
          </Typography>
        }
        actions={
          isAdmin ? (
            <Button
              component={Link}
              to="/pm/new"
              variant="contained"
              startIcon={<AddOutlined />}
            >
              ตั้งรอบ PM
            </Button>
          ) : undefined
        }
      />

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", sm: "repeat(3, minmax(0, 1fr))" },
          gap: 2,
        }}
      >
        <OverviewTile
          icon={<AssignmentTurnedInOutlined fontSize="small" />}
          label="กำลังใช้งาน"
          value={activeCount}
          tone="success"
        />
        <OverviewTile
          icon={<AccessTimeOutlined fontSize="small" />}
          label="ใกล้ถึงหรือเกินกำหนด"
          value={attentionCount}
          tone="warning"
        />
        <OverviewTile
          icon={<EngineeringOutlined fontSize="small" />}
          label="ยังไม่มอบหมายช่าง"
          value={unassignedCount}
          tone="primary"
        />
      </Box>

      {schedules.isError && <Alert severity="error">ไม่สามารถโหลดแผน PM ได้</Alert>}
      {isAdmin && unassignedCount > 0 && (
        <Alert severity="warning" icon={<WarningAmberOutlined />}>
          มี {unassignedCount} แผนที่กำลังใช้งานแต่ยังไม่มอบหมายช่าง
          กรุณาเลือกผู้รับผิดชอบเพื่อให้ช่างเห็นงานและบันทึกผลได้
        </Alert>
      )}

      {!items.length && !schedules.isError && (
        <MainCard>
          <EmptyState
            icon={<CalendarMonthOutlined sx={{ fontSize: 42, color: "primary.light" }} />}
            message={
              <Stack spacing={0.5} sx={{ alignItems: "center" }}>
                <Typography variant="h6" color="text.primary">
                  ยังไม่มีแผน PM
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {isAdmin
                    ? "เริ่มสร้างรอบตรวจเพื่อวางแผนบำรุงรักษาครุภัณฑ์"
                    : "ยังไม่มีแผนบำรุงรักษาเชิงป้องกันในขณะนี้"}
                </Typography>
              </Stack>
            }
            action={
              isAdmin ? (
                <Button
                  component={Link}
                  to="/pm/new"
                  variant="contained"
                  startIcon={<AddOutlined />}
                  sx={{ mt: 1 }}
                >
                  ตั้งรอบ PM แรก
                </Button>
              ) : undefined
            }
            sx={{ py: 3 }}
          />
        </MainCard>
      )}

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "1fr",
            lg: "repeat(2, minmax(0, 1fr))",
          },
          gap: 2,
          alignItems: "stretch",
        }}
      >
        {orderedItems.map((schedule) => {
          const due = getPMDueDetail(schedule);
          const needsAttention =
            schedule.status === "active" && (due.color === "warning" || due.color === "error");
          const accentColor = needsAttention
            ? due.color === "error"
              ? "error.main"
              : "warning.main"
            : schedule.status === "active"
              ? "success.main"
              : "divider";

          return (
            <MainCard
              key={schedule.id}
              contentSx={{
                p: 0,
                height: "100%",
                display: "flex",
                flexDirection: "column",
              }}
              sx={{
                height: "100%",
                overflow: "hidden",
                borderLeft: 4,
                borderLeftColor: accentColor,
                transition: "box-shadow 0.15s ease",
                "&:hover": {
                  boxShadow: `0px 6px 20px ${alpha(theme.palette.primary.main, 0.08)}`,
                },
              }}
            >
              {/* Row 1: Asset Name + Location + Status Chips */}
              <Box
                sx={{
                  px: 2.25,
                  py: 1.5,
                  display: "flex",
                  gap: 1.25,
                  alignItems: "flex-start",
                  justifyContent: "space-between",
                }}
              >
                <Stack direction="row" spacing={1.25} sx={{ alignItems: "center", minWidth: 0 }}>
                  <Box
                    sx={{
                      width: 38,
                      height: 38,
                      display: "grid",
                      placeItems: "center",
                      flexShrink: 0,
                      borderRadius: 1.5,
                      color: "primary.main",
                      bgcolor: alpha(theme.palette.primary.main, 0.08),
                    }}
                  >
                    <BuildOutlined fontSize="small" />
                  </Box>
                  <Box sx={{ minWidth: 0 }}>
                    <Typography variant="h6" noWrap sx={{ lineHeight: 1.3 }}>
                      {schedule.assetName}
                    </Typography>
                    <Stack direction="row" spacing={0.4} sx={{ mt: 0.15, alignItems: "center" }}>
                      <LocationOnOutlined sx={{ fontSize: 15, color: "text.secondary", flexShrink: 0 }} />
                      <Typography variant="caption" color="text.secondary" noWrap>
                        {schedule.locationLabel}
                      </Typography>
                    </Stack>
                  </Box>
                </Stack>
                <Stack
                  direction="row"
                  spacing={0.5}
                  useFlexGap
                  sx={{ flexWrap: "wrap", justifyContent: "flex-end", flexShrink: 0 }}
                >
                  <Chip
                    size="small"
                    label={statusLabels[schedule.status]}
                    color={statusColors[schedule.status]}
                    variant="outlined"
                  />
                  <Chip size="small" color={due.color} label={due.label} />
                </Stack>
              </Box>

              {/* Row 2: Compact 4-Column Metadata Strip */}
              <Box
                sx={{
                  px: 2.25,
                  py: 1.25,
                  display: "grid",
                  gridTemplateColumns: {
                    xs: "repeat(2, minmax(0, 1fr))",
                    sm: "repeat(4, minmax(0, 1fr))",
                  },
                  gap: 1.25,
                  bgcolor: alpha(theme.palette.background.default, 0.65),
                  borderTop: 1,
                  borderBottom: 1,
                  borderColor: "divider",
                }}
              >
                <DateItem
                  icon={<EventRepeatOutlined sx={{ fontSize: 14 }} />}
                  label="รอบตรวจ"
                  value={`ทุก ${schedule.intervalMonths} เดือน`}
                />
                <DateItem
                  icon={<HistoryOutlined sx={{ fontSize: 14 }} />}
                  label="ดำเนินการล่าสุด"
                  value={formatPMDate(schedule.lastDoneAt)}
                />
                <DateItem
                  icon={<CalendarMonthOutlined sx={{ fontSize: 14 }} />}
                  label="ครบกำหนดครั้งถัดไป"
                  value={formatPMDate(schedule.nextDueAt)}
                />
                <DateItem
                  icon={<AccessTimeOutlined sx={{ fontSize: 14 }} />}
                  label="สิ้นสุดแผน"
                  value={schedule.endAt ? formatPMDate(schedule.endAt) : "ไม่กำหนด"}
                />
              </Box>

              {/* Row 3: Technician & Plan Details */}
              <Box
                sx={{
                  px: 2.25,
                  py: 1.35,
                  display: "grid",
                  gridTemplateColumns: {
                    xs: "1fr",
                    sm: "minmax(140px, 0.72fr) minmax(0, 1.28fr)",
                  },
                  gap: 1.5,
                  flex: 1,
                }}
              >
                <Stack direction="row" spacing={0.75} sx={{ alignItems: "flex-start", minWidth: 0 }}>
                  <PersonOutlined color="primary" sx={{ fontSize: 18, mt: 0.15, flexShrink: 0 }} />
                  <Box sx={{ minWidth: 0 }}>
                    <Typography variant="caption" color="text.secondary" sx={{ display: "block", fontSize: "0.72rem" }}>
                      ช่างผู้รับผิดชอบ
                    </Typography>
                    <Typography variant="body2" noWrap sx={{ fontWeight: 600 }}>
                      {schedule.assignedTechnicianName ?? "ยังไม่มอบหมาย"}
                    </Typography>
                  </Box>
                </Stack>
                <Stack direction="row" spacing={0.75} sx={{ alignItems: "flex-start", minWidth: 0 }}>
                  <DescriptionOutlined color="primary" sx={{ fontSize: 18, mt: 0.15, flexShrink: 0 }} />
                  <Box sx={{ minWidth: 0 }}>
                    <Typography variant="caption" color="text.secondary" sx={{ display: "block", fontSize: "0.72rem" }}>
                      รายละเอียดแผน
                    </Typography>
                    <Typography
                      variant="body2"
                      sx={{
                        lineHeight: 1.45,
                        display: "-webkit-box",
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: "vertical",
                        overflow: "hidden",
                      }}
                    >
                      {schedule.planDetails || "ยังไม่ได้ระบุรายละเอียดแผน"}
                    </Typography>
                  </Box>
                </Stack>
              </Box>

              {/* Row 4: Compact Action Footer */}
              <Stack
                direction="row"
                spacing={1}
                useFlexGap
                sx={{
                  mt: "auto",
                  px: 2.25,
                  py: 1.15,
                  flexWrap: "wrap",
                  justifyContent: "flex-end",
                  bgcolor: alpha(theme.palette.background.default, 0.35),
                  borderTop: 1,
                  borderColor: "divider",
                }}
              >
                {isTechnician && schedule.status === "active" && (
                  <Button
                    component={Link}
                    to={`/pm/${schedule.id}/complete`}
                    variant="contained"
                    size="small"
                    startIcon={<BuildOutlined fontSize="small" />}
                  >
                    บันทึกผล PM
                  </Button>
                )}
                {(isAdmin || isTechnician) && (
                  <Button
                    component={Link}
                    to={`/pm/${schedule.id}/complete`}
                    variant="outlined"
                    size="small"
                    startIcon={<HistoryOutlined fontSize="small" />}
                  >
                    รายละเอียดและประวัติ
                  </Button>
                )}
                {(isAdmin || isTechnician) && (
                  <Button
                    component={Link}
                    to={`/pm/${schedule.id}/edit`}
                    variant="outlined"
                    size="small"
                  >
                    แก้ไขแผน
                  </Button>
                )}
              </Stack>
            </MainCard>
          );
        })}
      </Box>
    </Stack>
  );
}
