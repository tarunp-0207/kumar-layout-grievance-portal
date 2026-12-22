import React from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import {
  BarChart3,
  Bell,
  CheckCircle2,
  ClipboardList,
  Clock,
  FilePlus2,
  FileText,
  HelpCircle,
  Hourglass,
  LayoutDashboard,
  Megaphone,
  RotateCcw,
  Search,
  Settings,
  Tags,
  User,
  UserCheck,
  Users,
  Wrench,
} from 'lucide-react';

import PublicLayout from '../components/layout/PublicLayout';
import DashboardLayout from '../components/layout/DashboardLayout';
import ProtectedRoute from './ProtectedRoute';

// Public & Auth
import HomePage from '../pages/public/HomePage';
import AboutPage from '../pages/public/AboutPage';
import TrackComplaintPage from '../pages/public/TrackComplaintPage';
import NoticesPage from '../pages/public/NoticesPage';
import LoginPage from '../pages/auth/LoginPage';
import RegisterPage from '../pages/auth/RegisterPage';
import ForgotPasswordPage from '../pages/auth/ForgotPasswordPage';
import ResetPasswordPage from '../pages/auth/ResetPasswordPage';

// Shared Dashboard Views
import NotificationsView from '../components/dashboard/NotificationsView';
import ProfileView from '../components/dashboard/ProfileView';

// Resident
import ResidentOverview from '../pages/resident/ResidentOverview';
import SubmitGrievance from '../pages/resident/SubmitGrievance';
import MyGrievances from '../pages/resident/MyGrievances';
import ResidentComplaintDetails from '../pages/resident/ResidentComplaintDetails';
import ResidentTrack from '../pages/resident/ResidentTrack';
import ResidentHelp from '../pages/resident/ResidentHelp';

// Staff
import StaffOverview from '../pages/staff/StaffOverview';
import StaffComplaintList from '../pages/staff/StaffComplaintList';
import StaffComplaintDetails from '../pages/staff/StaffComplaintDetails';

// Admin
import AdminOverview from '../pages/admin/AdminOverview';
import AdminGrievanceList from '../pages/admin/AdminGrievanceList';
import AdminComplaintDetails from '../pages/admin/AdminComplaintDetails';
import AssignComplaints from '../pages/admin/AssignComplaints';
import ManageResidents from '../pages/admin/ManageResidents';
import ManageStaff from '../pages/admin/ManageStaff';
import CategoriesPriorities from '../pages/admin/CategoriesPriorities';
import AnalyticsReports from '../pages/admin/AnalyticsReports';
import AdminNotices from '../pages/admin/AdminNotices';
import AdminSettings from '../pages/admin/AdminSettings';

const residentNav = [
  { to: '/resident/dashboard', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/resident/submit', label: 'Submit Grievance', icon: FilePlus2 },
  { to: '/resident/complaints', label: 'My Grievances', icon: FileText },
  { to: '/resident/track', label: 'Track Grievance', icon: Search },
  { to: '/resident/notifications', label: 'Notifications', icon: Bell },
  { to: '/resident/notices', label: 'Community Notices', icon: Megaphone },
  { to: '/resident/profile', label: 'My Profile', icon: User },
  { to: '/resident/help', label: 'Help & Support', icon: HelpCircle },
];

const staffNav = [
  { to: '/staff/dashboard', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/staff/assigned', label: 'Assigned Complaints', icon: ClipboardList },
  { to: '/staff/in-progress', label: 'In Progress', icon: Wrench },
  { to: '/staff/completed', label: 'Completed Complaints', icon: CheckCircle2 },
  { to: '/staff/notifications', label: 'Notifications', icon: Bell },
  { to: '/staff/profile', label: 'My Profile', icon: User },
];

const adminNav = [
  { to: '/admin/dashboard', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/grievances', label: 'All Grievances', icon: FileText },
  { to: '/admin/pending', label: 'Pending Grievances', icon: Hourglass },
  { to: '/admin/in-progress', label: 'In Progress', icon: Clock },
  { to: '/admin/resolved', label: 'Resolved Grievances', icon: CheckCircle2 },
  { to: '/admin/reopened', label: 'Reopened Grievances', icon: RotateCcw },
  { to: '/admin/residents', label: 'Manage Residents', icon: Users },
  { to: '/admin/staff', label: 'Manage Staff', icon: UserCheck },
  { to: '/admin/assign', label: 'Assign Complaints', icon: ClipboardList },
  { to: '/admin/categories', label: 'Categories & Priorities', icon: Tags },
  { to: '/admin/analytics', label: 'Analytics & Reports', icon: BarChart3 },
  { to: '/admin/notices', label: 'Community Notices', icon: Megaphone },
  { to: '/admin/notifications', label: 'Notifications', icon: Bell },
  { to: '/admin/settings', label: 'Settings', icon: Settings },
];

export default function AppRoutes() {
  return (
    <Routes>
      {/* Public Website Routes */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/track" element={<TrackComplaintPage />} />
        <Route path="/notices" element={<NoticesPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
      </Route>

      {/* Resident Dashboard Routes */}
      <Route
        path="/resident"
        element={
          <ProtectedRoute allowedRoles={['resident', 'admin']}>
            <DashboardLayout
              roleLabel="Resident Portal"
              navItems={residentNav}
              notificationPath="/resident/notifications"
            />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<ResidentOverview />} />
        <Route path="submit" element={<SubmitGrievance />} />
        <Route path="complaints" element={<MyGrievances />} />
        <Route path="complaints/:id" element={<ResidentComplaintDetails />} />
        <Route path="track" element={<ResidentTrack />} />
        <Route path="notifications" element={<NotificationsView complaintBasePath="/resident/complaints" />} />
        <Route path="notices" element={<NoticesPage embedded />} />
        <Route path="profile" element={<ProfileView />} />
        <Route path="help" element={<ResidentHelp />} />
      </Route>

      {/* Staff Dashboard Routes */}
      <Route
        path="/staff"
        element={
          <ProtectedRoute allowedRoles={['staff', 'admin']}>
            <DashboardLayout
              roleLabel="Staff Workspace"
              navItems={staffNav}
              notificationPath="/staff/notifications"
            />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<StaffOverview />} />
        <Route
          path="assigned"
          element={
            <StaffComplaintList
              title="Assigned Complaints"
              description="All grievances currently assigned to your staff account."
            />
          }
        />
        <Route
          path="in-progress"
          element={
            <StaffComplaintList
              title="In Progress"
              description="Active complaints currently being worked on or awaiting external action."
              statuses={['In Progress', 'Pending External Action', 'Reopened']}
            />
          }
        />
        <Route
          path="completed"
          element={
            <StaffComplaintList
              title="Completed Complaints"
              description="Complaints marked resolved or closed."
              statuses={['Resolved', 'Closed']}
            />
          }
        />
        <Route path="complaints/:id" element={<StaffComplaintDetails />} />
        <Route path="notifications" element={<NotificationsView complaintBasePath="/staff/complaints" />} />
        <Route path="profile" element={<ProfileView title="Staff Profile" />} />
      </Route>

      {/* Admin Dashboard Routes */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <DashboardLayout
              roleLabel="Admin Console"
              navItems={adminNav}
              notificationPath="/admin/notifications"
            />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<AdminOverview />} />
        <Route
          path="grievances"
          element={
            <AdminGrievanceList
              title="All Grievances"
              description="Search, filter, sort, and manage every grievance submitted in Kumar Layout."
            />
          }
        />
        <Route
          path="pending"
          element={
            <AdminGrievanceList
              title="Pending Grievances"
              description="Newly submitted and acknowledged complaints awaiting assignment."
              lockedStatuses={['Submitted', 'Acknowledged']}
            />
          }
        />
        <Route
          path="in-progress"
          element={
            <AdminGrievanceList
              title="In Progress"
              description="Complaints assigned to staff or awaiting external civic action."
              lockedStatuses={['Assigned', 'In Progress', 'Pending External Action']}
            />
          }
        />
        <Route
          path="resolved"
          element={
            <AdminGrievanceList
              title="Resolved Grievances"
              description="Completed and closed complaints."
              lockedStatuses={['Resolved', 'Closed']}
            />
          }
        />
        <Route
          path="reopened"
          element={
            <AdminGrievanceList
              title="Reopened Grievances"
              description="Complaints reopened by residents requiring renewed attention."
              lockedStatuses={['Reopened']}
            />
          }
        />
        <Route path="complaints/:id" element={<AdminComplaintDetails />} />
        <Route path="residents" element={<ManageResidents />} />
        <Route path="staff" element={<ManageStaff />} />
        <Route path="assign" element={<AssignComplaints />} />
        <Route path="categories" element={<CategoriesPriorities />} />
        <Route path="analytics" element={<AnalyticsReports />} />
        <Route path="notices" element={<AdminNotices />} />
        <Route path="notifications" element={<NotificationsView complaintBasePath="/admin/complaints" />} />
        <Route path="settings" element={<AdminSettings />} />
      </Route>

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
