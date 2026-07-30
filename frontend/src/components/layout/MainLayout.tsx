import React, { useState } from "react";
import ThemeToggle from "../ThemeToggle";
import { Outlet, useNavigate, useLocation, Link } from "react-router-dom";
import {
  Box,
  Drawer,
  AppBar,
  Toolbar,
  List,
  Typography,
  Divider,
  IconButton,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Avatar,
  Menu,
  MenuItem,
  Chip,
  Tooltip,
} from "@mui/material";
import {
  Menu as MenuIcon,
  Dashboard as DashboardIcon,
  Folder as FolderIcon,
  PlaylistAddCheck as TestIcon,
  History as HistoryIcon,
  ReceiptLong as AuditIcon,
  ExitToApp as LogoutIcon,
} from "@mui/icons-material";
import { useAuthStore } from "../../store/authStore";

const drawerWidth = 260;

const MainLayout: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);

  const [mobileOpen, setMobileOpen] = useState(false);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = () => {
    handleMenuClose();
    logout();
    navigate("/login");
  };

  // Nav list specifying path, label, icon, active, and phase description
  const menuItems: { text: string; icon: React.ReactNode; path: string; active: boolean; phase?: string }[] = [
    {
    text: "Dashboard",
    icon: <DashboardIcon />,
    path: "/dashboard",
    active: true,
  },

  {
    text: "Projects",
    icon: <FolderIcon />,
    path: "/projects",
    active: true,
  },
];

  const drawerContent = (
    <Box sx={{ display: "flex", flexDirection: "column", height: "100%", bgcolor: "background.paper" }}>
      {/* Brand Header */}
      <Box sx={{ p: 3, display: "flex", alignItems: "center", gap: 1 }}>
        <Box
          sx={{
            width: 32,
            height: 32,
            borderRadius: "6px",
            bgcolor: "primary.main",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            boxShadow: "0 0 12px rgba(99, 102, 241, 0.4)",
          }}
        >
          <Typography variant="h6" color="white" sx={{ fontWeight: 800, fontSize: "1.1rem" }}>
            QA
          </Typography>
        </Box>
        <Typography variant="h6" color="text.primary" sx={{ fontWeight: 800, fontSize: "1.1rem" }}>
          Data QA Platform
        </Typography>
      </Box>
      <Divider />

      {/* Navigation Links */}
      <List sx={{ px: 2, py: 3, flexGrow: 1 }}>
        {menuItems.map((item) => {
          const isSelected = location.pathname === item.path;

          return (
            <ListItem key={item.text} disablePadding sx={{ mb: 1 }}>
              <ListItemButton
                component={Link}
                to={item.path}
                selected={isSelected}
                sx={{
                  borderRadius: "8px",
                  color: isSelected ? "primary.main" : "text.secondary",
                  bgcolor: isSelected ? "action.selected" : "transparent",
                  "&:hover": {
                    bgcolor: "action.hover",
                    color: "text.primary",
                  },
                }}
              >
                <ListItemIcon
                  sx={{
                    color: isSelected ? "primary.main" : "text.secondary",
                    minWidth: 40,
                  }}
                >
                  {item.icon}
                </ListItemIcon>

                <ListItemText
                  primary={item.text}
                  primaryTypographyProps={{
                    fontSize: "0.875rem",
                    fontWeight: isSelected ? 600 : 500,
                  }}
                />
              </ListItemButton>
            </ListItem>
          );
        })}
      </List>

      {/* Footer / Logout */}
      <Box sx={{ p: 2 }}>
        <Divider sx={{ mb: 2 }} />
        <ListItemButton
          onClick={handleLogout}
          sx={{
            borderRadius: "8px",
            color: "secondary.main",
            "&:hover": { bgcolor: "rgba(244, 63, 94, 0.08)" },
          }}
        >
          <ListItemIcon sx={{ color: "secondary.main", minWidth: 40 }}>
            <LogoutIcon />
          </ListItemIcon>
          <ListItemText primary="Sign Out" primaryTypographyProps={{ fontSize: "0.875rem", fontWeight: 600 }} />
        </ListItemButton>
      </Box>
    </Box>
  );

  return (
    <Box sx={{ display: "flex", minHeight: "100vh", bgcolor: "background.default" }}>
      {/* Top App Bar */}
      <AppBar
        position="fixed"
        sx={{
          width: { sm: `calc(100% - ${drawerWidth}px)` },
          ml: { sm: `${drawerWidth}px` },
        }}
      >
        <Toolbar sx={{ justifyContent: "space-between", px: { xs: 2, sm: 3 } }}>
          {/* Mobile menu trigger */}
          <IconButton
            color="inherit"
            edge="start"
            onClick={handleDrawerToggle}
            sx={{ mr: 2, display: { sm: "none" } }}
          >
            <MenuIcon />
          </IconButton>

          {/* Breadcrumbs Placeholder */}
          <Box>
  <Typography
  variant="body2"
  color="text.secondary"
  sx={{ fontWeight: 500 }}
>
  Console /

  {location.pathname === "/dashboard" && " Dashboard"}

  {location.pathname === "/projects" && " Projects"}

  {location.pathname === "/tests" && " QA Test Builder"}

  {location.pathname === "/execution" && " Test Execution"}

  {location.pathname === "/reports" && " Reports"}

  {location.pathname === "/audit-logs" && " Audit Logs"}
</Typography>
</Box>

          {/* User Profile avatar menu */}
          <Box
  sx={{
    display: "flex",
    alignItems: "center",
    gap: 2,
  }}
>

  {/* Theme Toggle */}
  <ThemeToggle />

            {user && (
              <Box sx={{ display: { xs: "none", md: "block" }, textAlign: "right" }}>
                <Typography variant="body2" sx={{ fontWeight: 600, color: "text.primary" }}>
                  {user.full_name}
                </Typography>
                <Box sx={{ display: "flex", gap: 0.5, mt: 0.25, justifyContent: "flex-end" }}>
                  {user.roles.map((role) => (
                    <Chip
                      key={role}
                      label={role}
                      size="small"
                      color={role === "Admin" ? "primary" : "secondary"}
                      variant="outlined"
                      sx={{ height: 18, fontSize: "0.65rem", fontWeight: 600 }}
                    />
                  ))}
                </Box>
              </Box>
            )}

            <IconButton onClick={handleMenuOpen} sx={{ p: 0 }}>
              <Avatar
                sx={{
                  bgcolor: "primary.main",
                  boxShadow: "0 0 8px rgba(99, 102, 241, 0.4)",
                  width: 36,
                  height: 36,
                  fontSize: "0.95rem",
                  fontWeight: 600,
                }}
              >
                {user?.full_name.charAt(0).toUpperCase()}
              </Avatar>
            </IconButton>

            {/* Profile Dropdown */}
            <Menu
              anchorEl={anchorEl}
              open={Boolean(anchorEl)}
              onClose={handleMenuClose}
              transformOrigin={{ horizontal: "right", vertical: "top" }}
              anchorOrigin={{ horizontal: "right", vertical: "bottom" }}
              PaperProps={{
                sx: {
                  mt: 1.5,
                  minWidth: 160,
                  border: "1px solid rgba(255, 255, 255, 0.05)",
                  boxShadow: "0px 8px 16px rgba(0, 0, 0, 0.4)",
                },
              }}
            >
              <MenuItem onClick={handleLogout} sx={{ color: "secondary.main", fontSize: "0.875rem", fontWeight: 600 }}>
                <LogoutIcon fontSize="small" sx={{ mr: 1.5 }} /> Sign Out
              </MenuItem>
            </Menu>
          </Box>
        </Toolbar>
      </AppBar>

      {/* Sidebar Drawers */}
      <Box component="nav" sx={{ width: { sm: drawerWidth }, flexShrink: { sm: 0 } }}>
        {/* Mobile drawer */}
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={handleDrawerToggle}
          ModalProps={{ keepMounted: true }}
          sx={{
            display: { xs: "block", sm: "none" },
            "& .MuiDrawer-paper": { boxSizing: "border-box", width: drawerWidth, border: "none" },
          }}
        >
          {drawerContent}
        </Drawer>
        
        {/* Desktop drawer */}
        <Drawer
          variant="permanent"
          sx={{
            display: { xs: "none", sm: "block" },
            "& .MuiDrawer-paper": {
              boxSizing: "border-box",
              width: drawerWidth,
              borderRight: 1,
borderColor: "divider",
            },
          }}
          open
        >
          {drawerContent}
        </Drawer>
      </Box>

      {/* Main Content Area */}
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: { xs: 2, sm: 4 },
          width: { sm: `calc(100% - ${drawerWidth}px)` },
          mt: "64px",
          minHeight: "calc(100vh - 64px)",
          bgcolor: "background.default",
        }}
      >
        <Outlet />
      </Box>
    </Box>
  );
};

export default MainLayout;
