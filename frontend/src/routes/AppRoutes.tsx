import React from "react";
import { Navigate, Route, Routes } from "react-router-dom";

import { useAuthStore } from "../store/authStore";

import LoginPage from "../features/auth/pages/LoginPage";
import RegisterPage from "../features/auth/pages/RegisterPage";

import DashboardPage from "../features/dashboard/pages/DashboardPage";

import ProjectsPage from "../features/projects/pages/ProjectsPage";
import ProjectDetailsPage from "../features/projects/pages/ProjectDetailsPage";

import ConnectionsPage from "../features/connections/pages/ConnectionsPage";
import MetadataExplorerPage from "../features/metadata/pages/MetadataExplorerPage";

import MainLayout from "../components/layout/MainLayout";

import QATestsPage from "../features/qa-tests/pages/QATestsPage";

import TestExecutionPage from "../features/testExecution/pages/TestExecutionPage";

import ReportsPage from "../features/reports/pages/ReportsPage";

// ======================================================
// Protected Route Guard
// ======================================================

const AuthGuard = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const isAuthenticated = useAuthStore(
    (state) => state.isAuthenticated
  );

  return isAuthenticated ? (
    <>{children}</>
  ) : (
    <Navigate
      to="/login"
      replace
    />
  );
};

// ======================================================
// Guest Route Guard
// ======================================================

const GuestGuard = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const isAuthenticated = useAuthStore(
    (state) => state.isAuthenticated
  );

  return !isAuthenticated ? (
    <>{children}</>
  ) : (
    <Navigate
      to="/"
      replace
    />
  );
};

// ======================================================
// Application Routes
// ======================================================

export const AppRoutes: React.FC = () => {
  return (
    <Routes>

      {/* ========================================= */}
      {/* Public Routes */}
      {/* ========================================= */}

      <Route
        path="/login"
        element={
          <GuestGuard>
            <LoginPage />
          </GuestGuard>
        }
      />

      <Route
        path="/register"
        element={
          <GuestGuard>
            <RegisterPage />
          </GuestGuard>
        }
      />

      {/* ========================================= */}
      {/* Protected Routes */}
      {/* ========================================= */}

      <Route
        path="/"
        element={
          <AuthGuard>
            <MainLayout />
          </AuthGuard>
        }
      >

        {/* Redirect Home */}

        <Route
          index
          element={
            <Navigate
              to="dashboard"
              replace
            />
          }
        />

        {/* Dashboard */}

        <Route
          path="dashboard"
          element={<DashboardPage />}
        />

        {/* ========================================= */}
        {/* Projects */}
        {/* ========================================= */}

        <Route
          path="projects"
          element={<ProjectsPage />}
        />

        {/* ========================================= */}
        {/* Project Workspace */}
        {/* ========================================= */}

        <Route
          path="projects/:projectId"
          element={<ProjectDetailsPage />}
        >

          {/* Default Project Page */}

          <Route
            index
            element={
              <Navigate
                to="connections"
                replace
              />
            }
          />

          {/* Connection Manager */}

          <Route
            path="connections"
            element={<ConnectionsPage />}
          />

          {/* Metadata Explorer */}

          <Route
            path="metadata"
            element={<MetadataExplorerPage />}
          />

          {/* QA Tests */}

          <Route
            path="qa-tests"
            element={<QATestsPage />}
          />

          {/* Executions */}

          <Route
            path="executions"
            element={<TestExecutionPage />}          />

          {/* Reports */}

          <Route
            path="reports"
            element={<ReportsPage />}          />
        </Route>

      </Route>

      {/* ========================================= */}
      {/* Unknown Routes */}
      {/* ========================================= */}

      <Route
        path="*"
        element={
          <Navigate
            to="/"
            replace
          />
        }
      />

    </Routes>
  );
};

export default AppRoutes;