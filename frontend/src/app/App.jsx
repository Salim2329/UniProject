import { Route, Routes } from "react-router-dom";
import AppLayout from "../components/layout/AppLayout.jsx";
import PublicLayout from "../components/layout/PublicLayout.jsx";
import AdminPage from "../features/admin/AdminPage.jsx";
import LoginPage from "../features/auth/LoginPage.jsx";
import RequireAuth from "../features/auth/RequireAuth.jsx";
import SignupPage from "../features/auth/SignupPage.jsx";
import DashboardPage from "../features/dashboard/DashboardPage.jsx";
import HomePage from "../features/home/HomePage.jsx";
import InvitationsPage from "../features/memberships/InvitationsPage.jsx";
import ProfilePage from "../features/profile/ProfilePage.jsx";
import ProjectCreatePage from "../features/projects/ProjectCreatePage.jsx";
import ProjectDetailPage from "../features/projects/ProjectDetailPage.jsx";
import ProjectEditPage from "../features/projects/ProjectEditPage.jsx";
import ProjectsPage from "../features/projects/ProjectsPage.jsx";
import SupervisedProjectsPage from "../features/projects/SupervisedProjectsPage.jsx";
import MyTasksPage from "../features/tasks/MyTasksPage.jsx";
import NotFoundPage from "./NotFoundPage.jsx";

export default function App() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route index element={<HomePage />} />
        <Route path="login" element={<LoginPage />} />
        <Route path="signup" element={<SignupPage />} />
      </Route>

      <Route element={<RequireAuth />}>
        <Route element={<AppLayout />}>
          <Route path="dashboard" element={<DashboardPage />} />
          <Route path="projects" element={<ProjectsPage />} />
          <Route path="projects/new" element={<ProjectCreatePage />} />
          <Route path="projects/:id" element={<ProjectDetailPage />} />
          <Route path="projects/:id/edit" element={<ProjectEditPage />} />
          <Route path="tasks" element={<MyTasksPage />} />
          <Route path="invitations" element={<InvitationsPage />} />
          <Route path="supervised" element={<SupervisedProjectsPage />} />
          <Route path="profile" element={<ProfilePage />} />
          <Route element={<RequireAuth role="admin" />}>
            <Route path="admin" element={<AdminPage />} />
          </Route>
        </Route>
      </Route>

      <Route element={<PublicLayout />}>
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
