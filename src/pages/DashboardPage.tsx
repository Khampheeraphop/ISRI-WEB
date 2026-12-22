import {
  AssignmentLateOutlined,
  HourglassTopOutlined,
  LocationOnOutlined,
  PersonAddAltOutlined,
} from "@mui/icons-material";
import {
  Box,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Skeleton,
  Stack,
  Typography,
  useTheme,
} from "@mui/material";
import { alpha } from "@mui/material/styles";
import type { ApexOptions } from "apexcharts";
import { lazy, useMemo, useState, type ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import { EmptyState } from "../components/base/EmptyState";
import { MainCard } from "../components/base/MainCard";
import { PageHeader } from "../components/base/PageHeader";
import {
  getDashboardSummary,
  getMonthlyReportingCounts,
} from "../features/dashboard/dashboardApi";
import { ReportingRateCard } from "../features/dashboard/ReportingRateCard";
import { TechnicianWorkloadCard } from "../features/dashboard/TechnicianWorkloadCard";
import { IncentiveOverviewCard } from "../features/dashboard/IncentiveOverviewCard";
import { HotspotCard } from "../features/dashboard/HotspotCard";
import { PmDueOverviewCard } from "../features/dashboard/PmDueOverviewCard";

const DashboardChart = lazy(() => import("react-apexcharts"));

const statusLabels: Record<string, string> = {
  submitted: "รอตรวจสอบ",
  pending_assignment: "รอตรวจสอบ",
  assigned: "รอช่างรับงาน",
  in_progress: "กำลังดำเนินการซ่อม",
  pending_parts_approval: "รออนุมัติเบิกอะไหล่",
  waiting_parts: "รออะไหล่",
  pending_repair_approval: "รอตรวจรับงานซ่อม",
  done: "ปิดงาน",
  rejected: "ไม่รับรายการ",
};

const thaiDateTime = new Intl.DateTimeFormat("th-TH", {
  day: "numeric",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Asia/Bangkok",
});
const months = [
  "มกราคม",
  "กุมภาพันธ์",
  "มีนาคม",
  "เมษายน",
  "พฤษภาคม",
  "มิถุนายน",
  "กรกฎาคม",
  "สิงหาคม",
  "กันยายน",
  "ตุลาคม",
  "พฤศจิกายน",
  "ธันวาคม",
];
function minutesLabel(value: number | null) {
  if (value === null) return "–";
  if (value < 60) return `${value} นาที`;
  return `${Math.floor(value / 60)} ชม. ${value % 60} นาที`;
}

function AttentionCard({
  icon,
  label,
  value,
  tone,
}: {
  icon: ReactNode;
  label: string;
  value: number;
  tone: "error" | "warning" | "info";
}) {
  const theme = useTheme();
  const paletteTone = theme.palette[tone];
  const isUrgent = value > 0;

  return (
    <MainCard
      contentSx={{
        px: 2.25,
        py: 1.75,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 2,
        height: "100%",
      }}
      sx={{
        borderLeft: "4px solid",
        borderLeftColor: paletteTone.main,
        transition: "box-shadow 0.2s ease, transform 0.2s ease",
        "&:hover": {
          boxShadow: `0px 6px 20px ${alpha(theme.palette.primary.main, 0.08)}`,
        },
      }}
    >
      <Box sx={{ minWidth: 0 }}>
        <Typography
          variant="body2"
          color="text.secondary"
          sx={{ fontWeight: 500, lineHeight: 1.35 }}
        >
          {label}
        </Typography>
        <Typography
          variant="h3"
          sx={{
            mt: 0.35,
            fontWeight: 700,
            color: isUrgent ? `${tone}.main` : "text.primary",
            lineHeight: 1.15,
            fontVariantNumeric: "tabular-nums",
          }}
        >
          {value.toLocaleString("th-TH")}
        </Typography>
      </Box>
      <Box
        sx={{
          width: 44,
          height: 44,
          borderRadius: 2,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          bgcolor: alpha(paletteTone.main, isUrgent ? 0.12 : 0.08),
          color: `${tone}.main`,
          flexShrink: 0,
        }}
      >
        {icon}
      </Box>
    </MainCard>
  );
}

function DashboardLoading() {
  return (
    <Stack spacing={2.5} sx={{ maxWidth: 1440, mx: "auto", width: "100%" }}>
      <Skeleton variant="rounded" height={84} />
      <Skeleton variant="rounded" height={88} />
      <Skeleton variant="rounded" height={390} />
    </Stack>
  );
}

export function DashboardPage() {
  const theme = useTheme();
  const today = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Bangkok",
    year: "numeric",
    month: "2-digit",
  }).formatToParts(new Date());
  const currentYear = Number(today.find((part) => part.type === "year")!.value);
  const currentMonth = Number(
    today.find((part) => part.type === "month")!.value,
  );
  const [month, setMonth] = useState(currentMonth);
  const [year, setYear] = useState(currentYear);
  const periodMonth = `${year}-${String(month).padStart(2, "0")}`;
  const summaryQuery = useQuery({
    queryKey: ["dashboard-summary", periodMonth],
    queryFn: () => getDashboardSummary(periodMonth),
  });
  const reportingRateQuery = useQuery({
    queryKey: ["monthly-reporting-counts", periodMonth],
    queryFn: () => getMonthlyReportingCounts(periodMonth),
  });
  const summary = summaryQuery.data;

  const totalStatusCount = useMemo(
    () =>
      summary?.statusCounts?.reduce((total, row) => total + row.count, 0) || 0,
    [summary?.statusCounts],
  );

  const hasStatusData = Boolean(
    summary?.statusCounts.some((item) => item.count > 0),
  );

  const statusColorMap = useMemo<Record<string, string>>(
    () => ({
      submitted: theme.palette.info.main,
      pending_assignment: theme.palette.info.main,
      assigned: theme.palette.info.main,
      in_progress: theme.palette.warning.main,
      pending_parts_approval: theme.palette.warning.main,
      waiting_parts: theme.palette.secondary.main,
      pending_repair_approval: theme.palette.warning.main,
      done: theme.palette.success.main,
      rejected: theme.palette.error.main,
    }),
    [theme.palette],
  );

  const statusOptions = useMemo<ApexOptions>(
    () => ({
      chart: { fontFamily: theme.typography.fontFamily, toolbar: { show: false } },
      labels: (summary?.statusCounts ?? []).map(
        (item) => statusLabels[item.status] ?? item.status,
      ),
      colors: (summary?.statusCounts ?? []).map(
        (item) => statusColorMap[item.status] ?? theme.palette.text.secondary,
      ),
      dataLabels: { enabled: false },
      legend: { show: false },
      stroke: { colors: [theme.palette.background.paper], width: 3 },
      plotOptions: { pie: { donut: { size: "70%" } } },
      tooltip: { y: { formatter: (value) => `${value} รายการ` } },
    }),
    [
      summary?.statusCounts,
      statusColorMap,
      theme.palette.background.paper,
      theme.palette.text.secondary,
      theme.typography.fontFamily,
    ],
  );

  if (summaryQuery.isLoading || reportingRateQuery.isLoading)
    return <DashboardLoading />;
  if (summaryQuery.isError || !summary)
    return (
      <Box sx={{ maxWidth: 1440, mx: "auto", width: "100%" }}>
        <MainCard title="ไม่สามารถแสดงภาพรวมได้">
          <Typography color="text.secondary">
            กรุณาลองใหม่อีกครั้ง หรือแจ้งผู้ดูแลระบบหากปัญหายังคงอยู่
          </Typography>
        </MainCard>
      </Box>
    );

  return (
    <Box sx={{ maxWidth: 1440, mx: "auto", width: "100%" }}>
      <Stack spacing={2.5}>
        {/* Page Header & Filter Row */}
        <PageHeader
          eyebrow="ภาพรวมระบบ"
          title="ภาพรวมการดำเนินงาน"
          subtitle={
            <Stack
              direction={{ xs: "column", sm: "row" }}
              spacing={{ xs: 0.5, sm: 1.25 }}
              sx={{ alignItems: { xs: "flex-start", sm: "center" } }}
            >
              <Typography variant="body2" color="text.secondary">
                สรุปข้อมูลเดือน{months[month - 1]} {year + 543} · อัปเดต{" "}
                {thaiDateTime.format(new Date(summary.generatedAt))} น.
              </Typography>
              <Box
                component="span"
                sx={{
                  display: { xs: "none", sm: "inline-block" },
                  width: 4,
                  height: 4,
                  borderRadius: "50%",
                  bgcolor: "text.secondary",
                  opacity: 0.5,
                }}
              />
              <Typography variant="caption" color="text.secondary">
                สถิติรายงานและ KPI ใช้เดือนที่เลือก ส่วนงานค้างและกำหนดแผน PM แสดงสถานะปัจจุบัน
              </Typography>
            </Stack>
          }
          actions={
            <>
              <FormControl size="small" sx={{ minWidth: { xs: 120, sm: 140 } }}>
                <InputLabel id="dashboard-month">เดือน</InputLabel>
                <Select
                  labelId="dashboard-month"
                  label="เดือน"
                  value={month}
                  onChange={(event) => setMonth(Number(event.target.value))}
                >
                  {months.map((label, index) => (
                    <MenuItem
                      key={label}
                      value={index + 1}
                      disabled={year === currentYear && index + 1 > currentMonth}
                    >
                      {label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              <FormControl size="small" sx={{ minWidth: { xs: 90, sm: 110 } }}>
                <InputLabel id="dashboard-year">ปี</InputLabel>
                <Select
                  labelId="dashboard-year"
                  label="ปี"
                  value={year}
                  onChange={(event) => {
                    const value = Number(event.target.value);
                    setYear(value);
                    if (value === currentYear && month > currentMonth)
                      setMonth(currentMonth);
                  }}
                >
                  {[currentYear, currentYear - 1, currentYear - 2].map((item) => (
                    <MenuItem key={item} value={item}>
                      {item + 543}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </>
          }
        />

        {/* Tier 1: Actionable KPI Cards (Real-time Current Status) */}
        <Box>
          <Stack
            direction="row"
            spacing={0.75}
            sx={{ alignItems: "center", mb: 1 }}
          >
            <Box
              sx={{
                width: 6,
                height: 6,
                borderRadius: "50%",
                bgcolor: "primary.main",
              }}
            />
            <Typography
              variant="caption"
              color="text.secondary"
              sx={{ fontWeight: 600 }}
            >
              สถานะปัจจุบัน
            </Typography>
          </Stack>
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "1fr",
                sm: "repeat(3, minmax(0, 1fr))",
              },
              gap: 2,
            }}
          >
            <AttentionCard
              icon={<AssignmentLateOutlined fontSize="medium" />}
              label="เกิน SLA"
              value={summary.attention.overdue}
              tone="error"
            />
            <AttentionCard
              icon={<HourglassTopOutlined fontSize="medium" />}
              label="ใกล้เกิน SLA ภายใน 24 ชม."
              value={summary.attention.nearDue}
              tone="warning"
            />
            <AttentionCard
              icon={<PersonAddAltOutlined fontSize="medium" />}
              label="รอมอบหมายงาน"
              value={summary.attention.pendingAssignment}
              tone="info"
            />
          </Box>
        </Box>

        {/* Tier 2 & 3: Main Content Asymmetric 2-Column Grid (~65% / ~35%) */}
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "1fr",
              lg: "minmax(0, 1.85fr) minmax(320px, 1fr)",
            },
            gap: 2.5,
            alignItems: "start",
          }}
        >
          {/* Left Column (~65%) */}
          <Stack spacing={2.5} sx={{ minWidth: 0 }}>
            <ReportingRateCard
              data={reportingRateQuery.data}
              error={
                reportingRateQuery.error instanceof Error
                  ? reportingRateQuery.error
                  : null
              }
            />

            {/* Performance Section (SLA KPIs) */}
            <MainCard
              title={
                <Typography variant="h6">ประสิทธิภาพการดำเนินงาน</Typography>
              }
              subheader="ตัวชี้วัดความเร็วและคุณภาพการตอบสนองตาม SLA ของเดือนที่เลือก"
              sx={{
                "& .MuiCardHeader-root": {
                  px: { xs: 2, md: 2.75 },
                  py: 1.75,
                },
              }}
              contentSx={{ p: { xs: 2, md: 2.25 } }}
            >
              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: {
                    xs: "1fr",
                    sm: "repeat(2, minmax(0, 1fr))",
                    md: "repeat(4, minmax(0, 1fr))",
                  },
                  gap: 1.5,
                }}
              >
                <Box
                  sx={{
                    p: 1.75,
                    borderRadius: 1.5,
                    bgcolor: alpha(theme.palette.background.default, 0.65),
                    border: 1,
                    borderColor: "divider",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                  }}
                >
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{ fontWeight: 500, fontSize: "0.84rem", lineHeight: 1.35 }}
                  >
                    ตอบรับภายใน SLA
                  </Typography>
                  <Typography
                    variant="h4"
                    sx={{
                      mt: 0.75,
                      fontWeight: 700,
                      color: "text.primary",
                      letterSpacing: "-0.01em",
                      fontVariantNumeric: "tabular-nums",
                    }}
                  >
                    {summary.sla.responseOnTimeRate === null
                      ? "–"
                      : `${summary.sla.responseOnTimeRate}%`}
                  </Typography>
                </Box>

                <Box
                  sx={{
                    p: 1.75,
                    borderRadius: 1.5,
                    bgcolor: alpha(theme.palette.background.default, 0.65),
                    border: 1,
                    borderColor: "divider",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                  }}
                >
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{ fontWeight: 500, fontSize: "0.84rem", lineHeight: 1.35 }}
                  >
                    เวลาเฉลี่ยในการตอบรับ
                  </Typography>
                  <Typography
                    variant="h4"
                    sx={{
                      mt: 0.75,
                      fontWeight: 700,
                      color: "text.primary",
                      letterSpacing: "-0.01em",
                      fontVariantNumeric: "tabular-nums",
                    }}
                  >
                    {minutesLabel(summary.sla.averageResponseMinutes)}
                  </Typography>
                </Box>

                <Box
                  sx={{
                    p: 1.75,
                    borderRadius: 1.5,
                    bgcolor: alpha(theme.palette.background.default, 0.65),
                    border: 1,
                    borderColor: "divider",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                  }}
                >
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{ fontWeight: 500, fontSize: "0.84rem", lineHeight: 1.35 }}
                  >
                    ปิดงานภายใน SLA
                  </Typography>
                  <Typography
                    variant="h4"
                    sx={{
                      mt: 0.75,
                      fontWeight: 700,
                      color: "text.primary",
                      letterSpacing: "-0.01em",
                      fontVariantNumeric: "tabular-nums",
                    }}
                  >
                    {summary.sla.resolutionOnTimeRate === null
                      ? "–"
                      : `${summary.sla.resolutionOnTimeRate}%`}
                  </Typography>
                </Box>

                <Box
                  sx={{
                    p: 1.75,
                    borderRadius: 1.5,
                    bgcolor: alpha(theme.palette.background.default, 0.65),
                    border: 1,
                    borderColor: "divider",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                  }}
                >
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{ fontWeight: 500, fontSize: "0.84rem", lineHeight: 1.35 }}
                  >
                    เวลาเฉลี่ยในการปิดงาน
                  </Typography>
                  <Typography
                    variant="h4"
                    sx={{
                      mt: 0.75,
                      fontWeight: 700,
                      color: "text.primary",
                      letterSpacing: "-0.01em",
                      fontVariantNumeric: "tabular-nums",
                    }}
                  >
                    {minutesLabel(
                      summary.sla.averageClosureMinutes ??
                        summary.sla.averageResolutionMinutes ??
                        null,
                    )}
                  </Typography>
                </Box>
              </Box>
            </MainCard>

            <HotspotCard data={summary} />
            <IncentiveOverviewCard data={summary.incentives} />
          </Stack>

          {/* Right Column (~35%) */}
          <Stack spacing={2.5} sx={{ minWidth: 0 }}>
            {/* Status Distribution */}
            <MainCard
              title={
                <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
                  <LocationOnOutlined color="primary" fontSize="small" />
                  <Typography variant="h6">สถานะงานในช่วงเวลา</Typography>
                </Stack>
              }
              subheader="ภาพรวมสถานะของรายการที่แจ้งในเดือนที่เลือก"
              sx={{
                "& .MuiCardHeader-root": {
                  px: { xs: 2, md: 2.5 },
                  py: 1.75,
                },
              }}
              contentSx={{
                px: { xs: 2, md: 2.5 },
                py: hasStatusData ? 2 : 1.75,
              }}
            >
              {hasStatusData ? (
                <Box
                  sx={{
                    display: "grid",
                    gridTemplateColumns: { xs: "1fr", sm: "156px minmax(0, 1fr)" },
                    alignItems: "center",
                    gap: 2,
                  }}
                >
                  <Box sx={{ display: "flex", justifyContent: "center" }}>
                    <DashboardChart
                      type="donut"
                      height={180}
                      width={156}
                      options={statusOptions}
                      series={summary.statusCounts.map((item) => item.count)}
                    />
                  </Box>
                  <Stack spacing={0.75} sx={{ minWidth: 0 }}>
                    {summary.statusCounts.map((item) => {
                      const percent = Math.round(
                        (item.count / (totalStatusCount || 1)) * 100,
                      );
                      return (
                        <Box
                          key={item.status}
                          sx={{
                            display: "grid",
                            gridTemplateColumns: "1fr auto auto",
                            gap: 1.25,
                            alignItems: "center",
                            py: 0.45,
                            borderBottom: "1px dashed",
                            borderColor: "divider",
                            "&:last-child": { borderBottom: 0 },
                          }}
                        >
                          <Stack
                            direction="row"
                            spacing={1}
                            sx={{ minWidth: 0, alignItems: "center" }}
                          >
                            <Box
                              sx={{
                                width: 8,
                                height: 8,
                                borderRadius: "50%",
                                bgcolor:
                                  statusColorMap[item.status] ?? "text.secondary",
                                flexShrink: 0,
                              }}
                            />
                            <Typography
                              variant="body2"
                              noWrap
                              sx={{
                                color: "text.primary",
                                fontWeight: 500,
                                fontSize: "0.85rem",
                              }}
                            >
                              {statusLabels[item.status] ?? item.status}
                            </Typography>
                          </Stack>
                          <Typography
                            variant="body2"
                            sx={{
                              fontWeight: 700,
                              textAlign: "right",
                              minWidth: 26,
                              fontVariantNumeric: "tabular-nums",
                            }}
                          >
                            {item.count}
                          </Typography>
                          <Typography
                            variant="body2"
                            color="text.secondary"
                            sx={{
                              textAlign: "right",
                              minWidth: 42,
                              fontVariantNumeric: "tabular-nums",
                            }}
                          >
                            ({percent}%)
                          </Typography>
                        </Box>
                      );
                    })}
                  </Stack>
                </Box>
              ) : (
                <EmptyState
                  message="ไม่มีรายการแจ้งในเดือนที่เลือก"
                  sx={{ py: 1.5 }}
                />
              )}
            </MainCard>

            <TechnicianWorkloadCard data={summary.technicianWorkload} />
          </Stack>
        </Box>

        <PmDueOverviewCard data={summary.pm} />
      </Stack>
    </Box>
  );
}
