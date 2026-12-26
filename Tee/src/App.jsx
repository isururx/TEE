import { useState, useEffect, useCallback } from "react";
import { Navigate, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import Login from "./auth/Login.jsx";
import ForgotPassword from "./auth/ForgotPassword.jsx";
import CreateAccountUser from "./auth/CreateAccountUser.jsx";
import UserManagement from "./auth/UserManagement.jsx";
import CompleteProfile from "./auth/CompleteProfile.jsx";
import UserProfile from "./auth/UserProfile.jsx";
import UserProfileForAdmin from "./auth/UserProfileForAdmin.jsx";
import TwoStepVerification from "./auth/TwoStepVerification.jsx";
import OtpResent from "./auth/OtpResent.jsx";
import DiseaseDetection from "./disease/DiseaseDetection.jsx";
import AdminDashboard from "./dashboards/admin_dashboard.jsx";
import ManagerDashboard from "./dashboards/manager_dashboard.jsx";
import ManagerDashboardMobile from "./dashboards/manager_Dashobard_mobile.jsx";
import SupervisorDashboard from "./dashboards/supervisor_dashboard.jsx";
import SupervisorDashboardMobile from "./dashboards/supervisor_dashboard_mobile.jsx";
import WorkerDashboard from "./dashboards/worker_dashboard.jsx";
import StateAnalytics from "./analytics/stateAnalytics.jsx";
import YieldProductivity from "./analytics/YieldProductivity.jsx";
import InventoryConsumptionAnalytics from "./analytics/InventoryConsumptionAnalytics.jsx";
import WorkerPerformance from "./analytics/WorkerPerformance.jsx";
import BlockHealth from "./analytics/BlockHealth.jsx";
import ExportableReports from "./analytics/ExportableReports.jsx";
import BlockManagement from "./worker_block/block_management.jsx";
import BlockDetail from "./worker_block/block_detail.jsx";
import TaskManagement from "./worker_block/task_management.jsx";
import TrackAttendance from "./worker_block/track_attendence.jsx";
import InventoryManagement from "./inventory/inventory_management.jsx";
import SupplierManagement from "./inventory/supplier_management.jsx";
import ActivityLogs from "./auth/ActivityLogs.jsx";
import Settings from "./auth/Settings.jsx";
import NotFound from "./common components/NotFound.jsx";
import WorkerManagement from "./worker_block/worker_management.jsx";
import WorkerMyTasks from "./worker_block/WorkerMyTasks.jsx";
import { getStoredRole } from "./common components/sidebars/RoleSidebar.jsx";
import { getAccessToken, loadCurrentUser, clearSession } from "./auth/authSession.js";
import TEEAssistant from "./chatbot/TEEAssistant.jsx";

const PAGE_ROUTE_MAP = {
  login: "/login",
  welcomePage: "/login",
  welcome: "/login",
  workerLogin: "/login",
  forgotPassword: "/forgot-password",
  "forgot-password": "/forgot-password",
  twoStepVerification: "/verify-2fa",
  verification: "/verify-2fa",
  otp: "/verify-2fa",
  otpResent: "/otp-resent",
  createAccount: "/register",
  completeProfile: "/complete-profile",
  "complete-profile": "/complete-profile",
  createAccountStaff: "/users",
  users: "/users",
  profile: "/profile",
  settings: "/settings",
  userProfileForAdmin: "/admin/profile",
  adminProfile: "/admin/profile",
  dashboard: "/dashboard",
  adminDashboard: "/admin-dashboard",
  managerDashboard: "/manager-dashboard",
  "mobile-dashboard": "/manager-dashboard",
  supervisorDashboard: "/supervisor-dashboard",
  "supervisor-dashboard": "/supervisor-dashboard",
  supervisor: "/supervisor-dashboard",
  "mobile-supervisor-dashboard": "/supervisor-dashboard",
  workerDashboard: "/worker-dashboard",
  "worker-dashboard": "/worker-dashboard",
  worker: "/worker-dashboard",
  myTasks: "/my-tasks",
  MyTasks: "/my-tasks",
  workerTasks: "/my-tasks",
  "worker-tasks": "/my-tasks",
  detection: "/detection",
  analytics: "/analytics",
  yieldProductivity: "/yield-productivity",
  inventoryAnalytics: "/inventory-analytics",
  workerPerformance: "/worker-performance",
  blockHealth: "/block-health",
  exportReports: "/export-reports",
  StateAnalytics: "/analytics",
  BlockManagement: "/blocks",
  BlockDetail: "/blocks/detail",
  WorkerManagement: "/workers",
  workers: "/workers",
  TaskManagement: "/tasks",
  tasks: "/tasks",
  attendance: "/attendance",
  inventory: "/inventory",
  suppliers: "/suppliers",
  activityLogs: "/activity-logs",
  "activity-logs": "/activity-logs",
  logs: "/activity-logs",
};

const PUBLIC_PATHS = new Set([
  "/login",
  "/forgot-password",
  "/verify-2fa",
  "/otp-resent",
  "/register",
]);

const OPERATIONS_ROLES = ["admin", "manager", "supervisor"];
const ALL_ROLES = ["admin", "manager", "supervisor", "worker"];

function hasAuthSession() {
  if (typeof window === "undefined") return false;
  return Boolean(localStorage.getItem("token") || localStorage.getItem("access_token"));
}

function getCanonicalRole() {
  const role = getStoredRole();
  if (role.includes("admin")) return "admin";
  if (role.includes("supervisor")) return "supervisor";
  if (role.includes("worker") || role.includes("field")) return "worker";
  return "manager";
}

function getRoleDashboardPath() {
  const role = getCanonicalRole();
  if (role === "admin") return "/admin-dashboard";
  if (role === "supervisor") return "/supervisor-dashboard";
  if (role === "worker") return "/worker-dashboard";
  return "/manager-dashboard";
}

function resolveRoutePath(pageKey) {
  if (!pageKey) return getRoleDashboardPath();
  if (pageKey.startsWith("/")) return pageKey;
  if (pageKey === "dashboard") return getRoleDashboardPath();
  return PAGE_ROUTE_MAP[pageKey] || getRoleDashboardPath();
}

function PublicOnlyRoute({ children }) {
  if (hasAuthSession()) {
    return <Navigate to={getRoleDashboardPath()} replace />;
  }
  return children;
}

function RequireAuth({ allowedRoles = ALL_ROLES, allowIncomplete = false, children }) {
  if (!hasAuthSession()) {
    return <Navigate to="/login" replace />;
  }
  if (!allowIncomplete && localStorage.getItem("needs_profile_completion") === "true") {
    return <Navigate to="/complete-profile" replace />;
  }
  const role = getCanonicalRole();
  if (allowedRoles && !allowedRoles.includes(role)) {
    return <Navigate to={getRoleDashboardPath()} replace />;
  }
  return children;
}

function App() {
  const navigate = useNavigate();
  const location = useLocation();
  const [isMobile, setIsMobile] = useState(
    typeof window !== "undefined" ? window.innerWidth < 768 : false
  );

  const handleNavigate = useCallback(
    (pageKey) => {
      const targetPath = resolveRoutePath(pageKey);
      if (!hasAuthSession() && !PUBLIC_PATHS.has(targetPath)) {
        navigate("/login", { replace: true });
        return;
      }
      // Replace history entry when transitioning out of auth/public pages or logging out
      const shouldReplace =
        PUBLIC_PATHS.has(location.pathname) || targetPath === "/login";
      navigate(targetPath, { replace: shouldReplace });
    },
    [location.pathname, navigate]
  );

  useEffect(() => {
    let active = true;
    const restoreSession = async () => {
      if (!getAccessToken()) {
        return;
      }
      try {
        const user = await loadCurrentUser();
        if (active && user?.role) {
          localStorage.setItem("user_role", user.role);
        }
      } catch (error) {
        if (error?.status === 401 || error?.status === 403) {
          clearSession();
          if (active) {
            navigate("/login", { replace: true });
          }
        }
      }
    };
    const handleAuthChanged = (event) => {
      const user = event?.detail?.user || null;
      if (!user) {
        navigate("/login", { replace: true });
      }
    };
    restoreSession();
    window.addEventListener("tee-auth-changed", handleAuthChanged);
    return () => {
      active = false;
      window.removeEventListener("tee-auth-changed", handleAuthChanged);
    };
  }, [navigate]);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    const handleGlobalNavigate = (event) => {
      if (event?.detail) {
        handleNavigate(event.detail);
      }
    };
    const handleStorageChange = () => {
      if (!hasAuthSession()) {
        navigate("/login", { replace: true });
      }
    };
    window.addEventListener("resize", handleResize);
    window.addEventListener("tee-navigate", handleGlobalNavigate);
    window.addEventListener("storage", handleStorageChange);
    return () => {
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("tee-navigate", handleGlobalNavigate);
      window.removeEventListener("storage", handleStorageChange);
    };
  }, [handleNavigate, navigate]);

  const homePath = hasAuthSession() ? getRoleDashboardPath() : "/login";

  return (
    <>
    <Routes>
      {/* Public Auth Routes (redirect logged-in users straight to their dashboard) */}
      <Route path="/" element={<Navigate to={homePath} replace />} />
      <Route
        path="/login"
        element={
          <PublicOnlyRoute>
            <Login key="login" onNavigate={handleNavigate} initialMode="login" />
          </PublicOnlyRoute>
        }
      />
      <Route
        path="/register"
        element={
          <PublicOnlyRoute>
            <Login key="register" onNavigate={handleNavigate} initialMode="register" />
          </PublicOnlyRoute>
        }
      />
      <Route
        path="/forgot-password"
        element={
          <PublicOnlyRoute>
            <ForgotPassword onNavigate={handleNavigate} />
          </PublicOnlyRoute>
        }
      />
      <Route
        path="/verify-2fa"
        element={
          <PublicOnlyRoute>
            <TwoStepVerification
              onNavigate={handleNavigate}
              email={localStorage.getItem("verification_email") || "your registered email"}
            />
          </PublicOnlyRoute>
        }
      />
      <Route
        path="/otp-resent"
        element={
          <PublicOnlyRoute>
            <OtpResent
              onNavigate={handleNavigate}
              onReturn={() => handleNavigate("twoStepVerification")}
            />
          </PublicOnlyRoute>
        }
      />

      {/* Role Dashboards */}
      <Route
        path="/dashboard"
        element={<Navigate to={homePath} replace />}
      />
      <Route
        path="/admin-dashboard"
        element={
          <RequireAuth allowedRoles={["admin"]}>
            <AdminDashboard onNavigate={handleNavigate} />
          </RequireAuth>
        }
      />
      <Route
        path="/manager-dashboard"
        element={
          <RequireAuth allowedRoles={["manager"]}>
            {isMobile ? (
              <ManagerDashboardMobile onNavigate={handleNavigate} />
            ) : (
              <ManagerDashboard onNavigate={handleNavigate} />
            )}
          </RequireAuth>
        }
      />
      <Route
        path="/supervisor-dashboard"
        element={
          <RequireAuth allowedRoles={["supervisor"]}>
            {isMobile ? (
              <SupervisorDashboardMobile onNavigate={handleNavigate} />
            ) : (
              <SupervisorDashboard onNavigate={handleNavigate} />
            )}
          </RequireAuth>
        }
      />
      <Route
        path="/worker-dashboard"
        element={
          <RequireAuth allowedRoles={["worker"]}>
            <WorkerDashboard onNavigate={handleNavigate} />
          </RequireAuth>
        }
      />
      <Route
        path="/my-tasks"
        element={
          <RequireAuth allowedRoles={["worker"]}>
            <WorkerMyTasks onNavigate={handleNavigate} />
          </RequireAuth>
        }
      />

      {/* Shared Protected Routes */}
      <Route
        path="/complete-profile"
        element={
          <RequireAuth allowedRoles={ALL_ROLES} allowIncomplete>
            <CompleteProfile onNavigate={handleNavigate} />
          </RequireAuth>
        }
      />
      <Route
        path="/detection"
        element={
          <RequireAuth allowedRoles={ALL_ROLES}>
            <DiseaseDetection onNavigate={handleNavigate} />
          </RequireAuth>
        }
      />
      <Route
        path="/profile"
        element={
          <RequireAuth allowedRoles={ALL_ROLES}>
            <UserProfile onNavigate={handleNavigate} />
          </RequireAuth>
        }
      />
      <Route
        path="/settings"
        element={
          <RequireAuth allowedRoles={ALL_ROLES}>
            <Settings onNavigate={handleNavigate} />
          </RequireAuth>
        }
      />

      {/* Operations & Management Routes */}
      <Route
        path="/analytics"
        element={
          <RequireAuth allowedRoles={OPERATIONS_ROLES}>
            <StateAnalytics onNavigate={handleNavigate} />
          </RequireAuth>
        }
      />
      <Route
        path="/yield-productivity"
        element={
          <RequireAuth allowedRoles={OPERATIONS_ROLES}>
            <YieldProductivity onNavigate={handleNavigate} />
          </RequireAuth>
        }
      />
      <Route
        path="/inventory-analytics"
        element={
          <RequireAuth allowedRoles={OPERATIONS_ROLES}>
            <InventoryConsumptionAnalytics onNavigate={handleNavigate} />
          </RequireAuth>
        }
      />
      <Route
        path="/worker-performance"
        element={
          <RequireAuth allowedRoles={OPERATIONS_ROLES}>
            <WorkerPerformance onNavigate={handleNavigate} />
          </RequireAuth>
        }
      />
      <Route
        path="/block-health"
        element={
          <RequireAuth allowedRoles={OPERATIONS_ROLES}>
            <BlockHealth onNavigate={handleNavigate} />
          </RequireAuth>
        }
      />
      <Route
        path="/export-reports"
        element={
          <RequireAuth allowedRoles={OPERATIONS_ROLES}>
            <ExportableReports onNavigate={handleNavigate} />
          </RequireAuth>
        }
      />
      <Route
        path="/blocks"
        element={
          <RequireAuth allowedRoles={OPERATIONS_ROLES}>
            <BlockManagement onNavigate={handleNavigate} />
          </RequireAuth>
        }
      />
      <Route
        path="/blocks/detail"
        element={
          <RequireAuth allowedRoles={OPERATIONS_ROLES}>
            <BlockDetail onNavigate={handleNavigate} />
          </RequireAuth>
        }
      />
      <Route
        path="/workers"
        element={
          <RequireAuth allowedRoles={OPERATIONS_ROLES}>
            <WorkerManagement onNavigate={handleNavigate} />
          </RequireAuth>
        }
      />
      <Route
        path="/tasks"
        element={
          <RequireAuth allowedRoles={OPERATIONS_ROLES}>
            <TaskManagement onNavigate={handleNavigate} />
          </RequireAuth>
        }
      />
      <Route
        path="/attendance"
        element={
          <RequireAuth allowedRoles={OPERATIONS_ROLES}>
            <TrackAttendance onNavigate={handleNavigate} />
          </RequireAuth>
        }
      />
      <Route
        path="/inventory"
        element={
          <RequireAuth allowedRoles={OPERATIONS_ROLES}>
            <InventoryManagement onNavigate={handleNavigate} />
          </RequireAuth>
        }
      />
      <Route
        path="/suppliers"
        element={
          <RequireAuth allowedRoles={OPERATIONS_ROLES}>
            <SupplierManagement onNavigate={handleNavigate} />
          </RequireAuth>
        }
      />

      {/* Admin-only Routes */}
      <Route
        path="/users"
        element={
          <RequireAuth allowedRoles={["admin"]}>
            <UserManagement onNavigate={handleNavigate} />
          </RequireAuth>
        }
      />
      <Route
        path="/admin/profile"
        element={
          <RequireAuth allowedRoles={["admin"]}>
            <UserProfileForAdmin onNavigate={handleNavigate} />
          </RequireAuth>
        }
      />
      <Route
        path="/activity-logs"
        element={
          <RequireAuth allowedRoles={["admin"]}>
            <ActivityLogs onNavigate={handleNavigate} />
          </RequireAuth>
        }
      />

      {/* 404 Not Found */}
      <Route
        path="*"
        element={<NotFound onNavigate={handleNavigate} isAuthenticated={hasAuthSession()} />}
      />
    </Routes>
    <TEEAssistant />
    </>
  );
}

export default App;
