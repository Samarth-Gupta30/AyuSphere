






import { lazy, Suspense } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";

import MainLayout from "../components/layout/MainLayout";
import PageLoader from "../components/common/PageLoader";
import ProtectedRoute from "./ProtectedRoute";
import { useAuth } from "../context/useAuth";

// Public pages
const Landing = lazy(() => import("../pages/Landing"));
const Login = lazy(() => import("../pages/auth/Login"));
const Register = lazy(() => import("../pages/auth/Register"));
const ResetPassword = lazy(() => import("../pages/auth/ResetPassword"));
const ForgotPassword = lazy(() => import("../pages/auth/ForgotPassword"));

// Dashboard
const Dashboard = lazy(() => import("../pages/dashboard/Dashboard"));

// Studies
const Studies = lazy(() => import("../pages/studies/Studies"));
const CreateStudy = lazy(() => import("../pages/studies/CreateStudy"));
const StudyDetails = lazy(() => import("../pages/studies/StudyDetails"));

// Trials
const Trials = lazy(() => import("../pages/trials/Trials"));
const TrialDetails = lazy(() => import("../pages/trials/TrialDetails"));
const TrialMembers = lazy(() => import("../pages/trials/TrialMembers"));

// Sites
const Sites = lazy(() => import("../pages/sites/Sites"));
const CreateSite = lazy(() => import("../pages/sites/CreateSite"));
const SiteDetails = lazy(() => import("../pages/sites/SiteDetails"));
const EditSite = lazy(() => import("../pages/sites/EditSite"));

// Participants
const Participants = lazy(() => import("../pages/participants/Participants"));
const CreateParticipant = lazy(() => import("../pages/participants/CreateParticipant"));
const ParticipantDetails = lazy(() => import("../pages/participants/ParticipantDetails"));
const EditParticipant = lazy(() => import("../pages/participants/EditParticipant"));

// Visits
const Visit = lazy(() => import("../pages/visits/Visit"));
const CreateVisit = lazy(() => import("../pages/visits/CreateVisit"));
const VisitDetails = lazy(() => import("../pages/visits/VisitDetails"));

// Milestones
const Milestones = lazy(() => import("../pages/milestones/Milestones"));
const CreateMilestone = lazy(() => import("../pages/milestones/CreateMilestone"));
const MilestoneDetails = lazy(() => import("../pages/milestones/MilestoneDetails"));

// Monitoring
const Monitoring = lazy(() => import("../pages/monitoring/Monitoring"));
const CreateMonitoringVisit = lazy(() => import("../pages/monitoring/CreateMonitoringVisit"));
const MonitoringDetails = lazy(() => import("../pages/monitoring/MonitoringDetails"));

// Protocol deviations
const ProtocolDeviations = lazy(() => import("../pages/deviations/ProtocolDeviations"));
const CreateProtocolDeviation = lazy(() => import("../pages/deviations/CreateProtocolDeviation"));
const ProtocolDeviationDetails = lazy(() => import("../pages/deviations/ProtocolDeviationDetails"));

// Data queries
const DataQueries = lazy(() => import("../pages/dataQueries/DataQueries"));
const CreateDataQuery = lazy(() => import("../pages/dataQueries/CreateDataQuery"));
const DataQueryDetails = lazy(() => import("../pages/dataQueries/DataQueryDetails"));

// Safety events
const SafetyEventList = lazy(() => import("../pages/safetyEvents/SafetyEventList"));
const CreateSafetyEvent = lazy(() => import("../pages/safetyEvents/CreateSafetyEvent"));
const SafetyEventDetails = lazy(() => import("../pages/safetyEvents/SafetyEventDetails"));

// Others
const AuditLogs = lazy(() => import("../pages/auditLogs/AuditLogs"));
const Notifications = lazy(() => import("../pages/notifications/Notifications"));
const Recruitment = lazy(() => import("../pages/recruitment/Recruitment"));
const Users = lazy(() => import("../pages/users/Users"));

function NotFoundRedirect() {
  const { isAuthenticated } = useAuth();

  if (import.meta.env.DEV) {
    console.warn(
      `[router] No route matched "${window.location.pathname}" — check for a typo'd Link/NavLink or a missing <Route>.`
    );
  }

  return <Navigate to={isAuthenticated ? "/dashboard" : "/"} replace />;
}

export default function AppRoutes() {
  return (
    <BrowserRouter>
      {/* Covers public pages (landing, login, etc.) that sit outside MainLayout */}
      <Suspense fallback={<PageLoader />}>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password/:token" element={<ResetPassword />} />

          <Route element={<ProtectedRoute />}>
            <Route element={<MainLayout />}>
              <Route path="/dashboard" element={<Dashboard />} />

              <Route path="/studies" element={<Studies />} />
              <Route path="/studies/create" element={<CreateStudy />} />
              <Route path="/studies/:studyId" element={<StudyDetails />} />

              <Route path="/trials" element={<Trials />} />
              <Route path="/trials/:trialId" element={<TrialDetails />} />
              <Route path="/trials/:trialId/members" element={<TrialMembers />} />

              <Route path="/trials/:trialId/sites" element={<Sites />} />
              <Route path="/trials/:trialId/sites/create" element={<CreateSite />} />
              <Route path="/trials/:trialId/sites/:siteId" element={<SiteDetails />} />
              <Route path="/trials/:trialId/sites/:siteId/edit" element={<EditSite />} />

              <Route path="/trials/:trialId/participants" element={<Participants />} />
              <Route path="/trials/:trialId/participants/create" element={<CreateParticipant />} />
              <Route path="/trials/:trialId/participants/:participantId" element={<ParticipantDetails />} />
              <Route path="/trials/:trialId/participants/:participantId/edit" element={<EditParticipant />} />

              <Route path="/trials/:trialId/participants/:participantId/visits" element={<Visit />} />
              <Route path="/trials/:trialId/participants/:participantId/visits/create" element={<CreateVisit />} />
              <Route path="/trials/:trialId/participants/:participantId/visits/:visitId" element={<VisitDetails />} />

              <Route path="/notifications" element={<Notifications />} />

              <Route path="/trials/:trialId/milestones" element={<Milestones />} />
              <Route path="/trials/:trialId/milestones/create" element={<CreateMilestone />} />
              <Route path="/trials/:trialId/milestones/:milestoneId" element={<MilestoneDetails />} />

              <Route path="/trials/:trialId/monitoring" element={<Monitoring />} />
              <Route path="/trials/:trialId/monitoring/create" element={<CreateMonitoringVisit />} />
              <Route path="/trials/:trialId/monitoring/:monitoringVisitId" element={<MonitoringDetails />} />

              <Route path="/trials/:trialId/deviations" element={<ProtocolDeviations />} />
              <Route path="/trials/:trialId/deviations/create" element={<CreateProtocolDeviation />} />
              <Route path="/trials/:trialId/deviations/:deviationId" element={<ProtocolDeviationDetails />} />

              <Route path="/trials/:trialId/data-queries" element={<DataQueries />} />
              <Route path="/trials/:trialId/data-queries/create" element={<CreateDataQuery />} />
              <Route path="/trials/:trialId/data-queries/:dataQueryId" element={<DataQueryDetails />} />

              <Route path="/trials/:trialId/recruitment" element={<Recruitment />} />

              <Route path="/trials/:trialId/safety-events" element={<SafetyEventList />} />
              <Route path="/trials/:trialId/safety-events/create" element={<CreateSafetyEvent />} />
              <Route path="/trials/:trialId/safety-events/:safetyEventId" element={<SafetyEventDetails />} />

              <Route path="/users" element={<Users />} />

              <Route path="/audit-logs" element={<AuditLogs />} />
            </Route>
          </Route>

          <Route path="*" element={<NotFoundRedirect />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}
