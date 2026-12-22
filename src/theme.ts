import { createTheme } from "@mui/material/styles";
import { alpha } from "@mui/material/styles";

const primaryMain = "#4B3B86";
const primaryDark = "#34285F";
const primaryLight = "#7C6BB0";
const secondaryMain = "#9C79DF";
const secondaryDark = "#6F4CB0";
const secondaryLight = "#C7B1F3";
const bgDefault = "#F2EEF8";
const bgPaper = "#FFFFFF";
const textPrimary = "#231B3A";
const textSecondary = "#6A5E8A";
const dividerColor = "#DFD7ED";
const errorMain = "#C1443A";
const warningMain = "#C68A2E";
const successMain = "#3B8F6D";
const infoMain = "#3E6FA6";

export const theme = createTheme({
  palette: {
    primary: {
      main: primaryMain,
      dark: primaryDark,
      light: primaryLight,
      contrastText: "#FFFFFF",
    },
    secondary: {
      main: secondaryMain,
      dark: secondaryDark,
      light: secondaryLight,
      contrastText: "#FFFFFF",
    },
    background: { default: bgDefault, paper: bgPaper },
    text: { primary: textPrimary, secondary: textSecondary },
    divider: dividerColor,
    error: { main: errorMain, contrastText: "#FFFFFF" },
    warning: { main: warningMain, contrastText: "#FFFFFF" },
    success: { main: successMain, contrastText: "#FFFFFF" },
    info: { main: infoMain, contrastText: "#FFFFFF" },
  },
  typography: {
    fontFamily: '"Anuphan", sans-serif',
    fontSize: 16,
    h1: { fontSize: "2.5rem", fontWeight: 700, lineHeight: 1.25, letterSpacing: "-0.025em" },
    h2: { fontSize: "2rem", fontWeight: 700, lineHeight: 1.28, letterSpacing: "-0.02em" },
    h3: { fontSize: "1.75rem", fontWeight: 700, lineHeight: 1.3, letterSpacing: "-0.015em" },
    h4: { fontSize: "1.375rem", fontWeight: 700, lineHeight: 1.35, letterSpacing: "-0.01em" },
    h5: { fontSize: "1.125rem", fontWeight: 700, lineHeight: 1.4 },
    h6: { fontSize: "1rem", fontWeight: 700, lineHeight: 1.45 },
    subtitle1: { fontSize: "0.95rem", fontWeight: 600, lineHeight: 1.45 },
    subtitle2: { fontSize: "0.85rem", fontWeight: 600, lineHeight: 1.4 },
    body1: { fontSize: "0.95rem", fontWeight: 400, lineHeight: 1.6 },
    body2: { fontSize: "0.875rem", fontWeight: 400, lineHeight: 1.55 },
    caption: { fontSize: "0.78rem", fontWeight: 500, lineHeight: 1.4 },
    button: { fontSize: "0.9rem", fontWeight: 600, textTransform: "none" },
  },
  shape: { borderRadius: 10 },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          backgroundColor: bgDefault,
          color: textPrimary,
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          boxShadow: `0px 2px 12px ${alpha(primaryMain, 0.05)}`,
          border: `1px solid ${dividerColor}`,
          backgroundColor: bgPaper,
        },
      },
    },
    MuiCard: {
      defaultProps: {
        elevation: 0,
      },
      styleOverrides: {
        root: {
          border: `1px solid ${dividerColor}`,
          boxShadow: `0px 1px 4px ${alpha(primaryMain, 0.04)}`,
          backgroundColor: bgPaper,
        },
      },
    },
    MuiCardHeader: {
      styleOverrides: {
        title: {
          fontSize: "1rem",
          fontWeight: 700,
          lineHeight: 1.4,
          color: textPrimary,
        },
        subheader: {
          fontSize: "0.82rem",
          fontWeight: 400,
          lineHeight: 1.45,
          color: textSecondary,
          marginTop: 2,
        },
      },
    },
    MuiButton: {
      defaultProps: {
        disableElevation: true,
      },
      styleOverrides: {
        root: {
          borderRadius: 8,
          boxShadow: "none",
          fontWeight: 600,
        },
        outlined: {
          backgroundColor: bgPaper,
          borderColor: dividerColor,
          "&:hover": {
            backgroundColor: alpha(primaryMain, 0.04),
            borderColor: primaryLight,
          },
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          fontWeight: 600,
        },
        sizeSmall: {
          height: 24,
          fontSize: "0.75rem",
        },
        outlined: {
          backgroundColor: bgPaper,
        },
      },
    },
    MuiAlert: {
      styleOverrides: {
        root: {
          borderRadius: 10,
          fontSize: "0.875rem",
          alignItems: "center",
        },
      },
    },
    MuiDialog: {
      styleOverrides: {
        paper: {
          borderRadius: 14,
          boxShadow: `0px 12px 36px ${alpha(primaryDark, 0.16)}`,
          border: `1px solid ${dividerColor}`,
        },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          backgroundColor: bgPaper,
          borderRadius: 8,
          "& .MuiOutlinedInput-notchedOutline": {
            borderColor: dividerColor,
          },
          "&:hover .MuiOutlinedInput-notchedOutline": {
            borderColor: primaryLight,
          },
        },
      },
    },
    MuiTableHead: {
      styleOverrides: {
        root: {
          backgroundColor: alpha(primaryMain, 0.055),
          "& .MuiTableCell-head": {
            fontWeight: 600,
            color: textPrimary,
            fontSize: "0.875rem",
            borderBottom: `1px solid ${dividerColor}`,
          },
        },
      },
    },
    MuiTableRow: {
      styleOverrides: {
        root: {
          "&.MuiTableRow-hover:hover": {
            backgroundColor: alpha(primaryMain, 0.025),
          },
        },
      },
    },
    MuiTab: {
      styleOverrides: {
        root: {
          textTransform: "none",
          fontWeight: 600,
          fontSize: "0.9rem",
        },
      },
    },
    MuiTooltip: {
      styleOverrides: {
        tooltip: {
          fontFamily: '"Anuphan", sans-serif',
          fontSize: "0.8rem",
          borderRadius: 8,
          backgroundColor: primaryDark,
        },
      },
    },
    MuiInputBase: { styleOverrides: { root: { fontSize: "0.95rem" } } },
    MuiFormLabel: { styleOverrides: { root: { fontSize: "0.9rem" } } },
    MuiMenuItem: { styleOverrides: { root: { fontSize: "0.9rem" } } },
  },
});
