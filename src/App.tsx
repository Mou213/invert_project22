import { Routes, Route } from "react-router-dom"
import HomePage from "./pages/homepage"
import RulesPage from "./pages/rulespage"
import ApplicationPage from "./pages/applicationpage"
import ApplicationFormPage from "./pages/applicationformpage"
import StaffLayout from "./pages/staff/StaffLayout"
import StaffDashboard from "./pages/staff/StaffDashboard"
import StaffApplicationsPage from "./pages/staff/StaffApplicationsPage"
import StaffConfigPage from "./pages/staff/StaffConfigPage"
import StaffStatusPage from "./pages/staff/StaffStatusPage"
import StaffLogsPage from "./pages/staff/StaffLogsPage"
import MyApplicationsPage from "./pages/myapplicationspage"
import AboutPage from "./pages/aboutpage"
import DashboardPage from "./pages/dashboardpage"
import TeamPage from "./pages/teampage"
import DevUpdatesPage from "./pages/devupdatespage"
import TrustscorePage from "./pages/trustscorepage"
import FivemLayout from "./pages/fivem/FivemLayout"
import FivemDashboard from "./pages/fivem/FivemDashboard"
import FivemPlayersPage from "./pages/fivem/FivemPlayersPage"
import FivemLogsPage from "./pages/fivem/FivemLogsPage"
import FivemEconomyPage from "./pages/fivem/FivemEconomyPage"
import FivemBansPage from "./pages/fivem/FivemBansPage"
import AdminPage from "./pages/admin/AdminPage"
import AdminRolesPage from "./pages/admin/AdminRolesPage"
import AdminLogsPage from "./pages/admin/AdminLogsPage"
import AdminRulesPage from "./pages/admin/AdminRulesPage"
import SystemIncident from "./components/SystemIncident"

export default function App() {
  return (
    <>
      <SystemIncident />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/regler" element={<RulesPage />} />
        <Route path="/trustscore" element={<TrustscorePage />} />
        <Route path="/om" element={<AboutPage />} />
        <Route path="/team" element={<TeamPage />} />
        <Route path="/udvikling" element={<DevUpdatesPage />} />
        <Route path="/ansogninger" element={<ApplicationPage />} />
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/a/:type" element={<ApplicationFormPage />} />
        <Route path="/mine-ansogninger" element={<MyApplicationsPage />} />
        
        <Route path="/admin" element={<StaffLayout />}>
          <Route index element={<StaffDashboard />} />
          <Route path="applications" element={<StaffApplicationsPage />} />
          <Route path="config" element={<StaffConfigPage />} />
          <Route path="status" element={<StaffStatusPage />} />
          <Route path="logs" element={<StaffLogsPage />} />
          <Route path="rules" element={<AdminRulesPage />} />
        </Route>

        <Route path="/superadmin">
          <Route index element={<AdminPage />} />
          <Route path="roles" element={<AdminRolesPage />} />
          <Route path="logs" element={<AdminLogsPage />} />
          <Route path="rules" element={<AdminRulesPage />} />
        </Route>

        <Route path="/fivem" element={<FivemLayout />}>
          <Route index element={<FivemDashboard />} />
          <Route path="players" element={<FivemPlayersPage />} />
          <Route path="logs" element={<FivemLogsPage />} />
          <Route path="economy" element={<FivemEconomyPage />} />
          <Route path="banned" element={<FivemBansPage />} />
        </Route>
      </Routes>
    </>
  )
}
