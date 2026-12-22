import { TrendingDownOutlined, TrendingUpOutlined } from "@mui/icons-material";
import { Alert, Box, Stack, Typography, useTheme } from "@mui/material";
import { alpha } from "@mui/material/styles";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { MainCard } from "../../components/base/MainCard";
import type { MonthlyReportingCount } from "./dashboardApi";

const thaiMonth = new Intl.DateTimeFormat("th-TH", { month: "short" });

function monthLabel(month: string) {
  return thaiMonth.format(new Date(`${month}-01T00:00:00Z`));
}

export function ReportingRateCard({
  data,
  error,
}: {
  data?: MonthlyReportingCount[];
  error?: Error | null;
}) {
  const theme = useTheme();
  const current = data?.at(-1) ?? { month: "", count: 0 };
  const previous = data?.at(-2) ?? { month: "", count: 0 };
  const change = previous.count
    ? ((current.count - previous.count) / previous.count) * 100
    : null;
  const isPositive = change === null || change >= 0;
  const changeColor = isPositive ? "success.main" : "warning.main";
  const changeBg = isPositive
    ? alpha(theme.palette.success.main, 0.1)
    : alpha(theme.palette.warning.main, 0.1);
  const ChangeIcon = isPositive ? TrendingUpOutlined : TrendingDownOutlined;
  const chartData = (data ?? []).map((item) => ({
    ...item,
    label: monthLabel(item.month),
  }));
  const maxCount = Math.max(...chartData.map((item) => item.count), 0);
  const yDomainMax = maxCount > 0 ? Math.ceil(maxCount * 1.15) : 4;

  const summaryHeader = !error ? (
    <Stack
      direction={{ xs: "column", sm: "row" }}
      spacing={{ xs: 0.75, sm: 1.5 }}
      sx={{
        alignItems: { xs: "flex-start", sm: "center" },
        justifyContent: { xs: "flex-start", sm: "flex-end" },
        flexWrap: "wrap",
      }}
    >
      <Stack
        direction="row"
        spacing={0.75}
        sx={{ alignItems: "baseline", flexShrink: 0 }}
      >
        <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 500 }}>
          เดือน{current.month ? monthLabel(current.month) : "ปัจจุบัน"}
        </Typography>
        <Typography
          variant="h4"
          color="primary.main"
          sx={{
            fontWeight: 700,
            lineHeight: 1.1,
            letterSpacing: "-0.02em",
            fontVariantNumeric: "tabular-nums",
          }}
        >
          {current.count.toLocaleString("th-TH")}
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 600 }}>
          เคส
        </Typography>
      </Stack>

      <Box
        sx={{
          display: "inline-flex",
          alignItems: "center",
          gap: 0.5,
          px: 1.1,
          py: 0.35,
          borderRadius: 1.5,
          bgcolor: changeBg,
          color: changeColor,
        }}
      >
        <ChangeIcon sx={{ fontSize: 16 }} />
        <Typography variant="caption" sx={{ fontWeight: 600, lineHeight: 1.2 }}>
          {change === null
            ? previous.count === 0 && current.count > 0
              ? "เริ่มมีการแจ้งเหตุในเดือนนี้"
              : "ไม่มีรายการแจ้งเหตุใน 2 เดือนล่าสุด"
            : `${change >= 0 ? "+" : ""}${Math.round(change)}% จากเดือนก่อน (${previous.count.toLocaleString("th-TH")} เคส)`}
        </Typography>
      </Box>
    </Stack>
  ) : undefined;

  return (
    <MainCard
      title={
        <Box
          sx={{
            display: "flex",
            flexDirection: { xs: "column", md: "row" },
            justifyContent: "space-between",
            alignItems: { xs: "flex-start", md: "center" },
            gap: { xs: 1.25, md: 2 },
          }}
        >
          <Box sx={{ minWidth: 0 }}>
            <Typography variant="h6">จำนวนการแจ้งเหตุรายเดือน</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.25 }}>
              จำนวนเหตุที่มีการแจ้งผ่านระบบใน 6 เดือนย้อนหลัง
            </Typography>
          </Box>
          {summaryHeader}
        </Box>
      }
      sx={{
        "& .MuiCardHeader-root": {
          px: { xs: 2, md: 2.75 },
          py: 2,
        },
      }}
      contentSx={{ px: { xs: 1.5, md: 2.5 }, pt: 2, pb: 2 }}
    >
      {error ? (
        <Alert severity="error">{error.message}</Alert>
      ) : (
        <Box sx={{ height: 204, width: "100%", minWidth: 0 }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartData}
              margin={{ top: 8, right: 12, left: -12, bottom: 0 }}
            >
              <CartesianGrid
                vertical={false}
                stroke={theme.palette.divider}
                strokeDasharray="3 3"
              />
              <XAxis
                dataKey="label"
                axisLine={false}
                tickLine={false}
                tick={{
                  fill: theme.palette.text.secondary,
                  fontFamily: theme.typography.fontFamily,
                  fontSize: 13,
                  fontWeight: 500,
                }}
                dy={6}
              />
              <YAxis
                allowDecimals={false}
                domain={[0, yDomainMax]}
                axisLine={false}
                tickLine={false}
                width={40}
                tick={{
                  fill: theme.palette.text.secondary,
                  fontFamily: theme.typography.fontFamily,
                  fontSize: 12,
                }}
              />
              <Tooltip
                cursor={{
                  fill: alpha(theme.palette.primary.main, 0.05),
                  radius: 4,
                }}
                contentStyle={{
                  backgroundColor: theme.palette.background.paper,
                  borderColor: theme.palette.divider,
                  borderRadius: 8,
                  boxShadow: `0px 4px 16px ${alpha(theme.palette.primary.main, 0.1)}`,
                  fontFamily: theme.typography.fontFamily,
                  fontSize: "0.875rem",
                }}
                formatter={(value) => [`${value ?? 0} เคส`, "รายการแจ้ง"]}
                labelFormatter={(label) => `เดือน${label}`}
              />
              <Bar dataKey="count" radius={[6, 6, 0, 0]} maxBarSize={44}>
                {chartData.map((entry, index) => (
                  <Cell
                    key={entry.month}
                    fill={
                      index === chartData.length - 1
                        ? theme.palette.primary.main
                        : theme.palette.divider
                    }
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </Box>
      )}
    </MainCard>
  );
}
