import { lazy, Suspense } from "react";
import type { ReactNode } from "react";
import { Routes, Route } from "react-router-dom";

import PageLoader from "../../shared/components/ui/feedback/PageLoader";
import ProtectedRoute from "./ProtectedRoute";
import AdminRoute from "./AdminRoute";
import SetupGate from "./SetupGate";
import NotFoundPage from "./NotFoundPage";
import RecordingLeaveNotice from "../../features/recording/components/RecordingLeaveNotice";
import AdminLayout from "../layouts/AdminLayout";

// La pantalla de entrada va en el paquete principal; el resto se descarga al visitarla.
import LoginPage from "../../features/auth/pages/LoginPage";

const RegisterPage = lazy(() => import("../../features/auth/pages/RegisterPage"));
const RoleSelectionPage = lazy(() => import("../../features/auth/pages/RoleSelectionPage"));
const VerifyEmailPage = lazy(() => import("../../features/auth/pages/VerifyEmailPage"));
const ForgotPasswordPage = lazy(() => import("../../features/auth/pages/ForgotPasswordPage"));
const ResetPasswordPage = lazy(() => import("../../features/auth/pages/ResetPasswordPage"));
const InitialSetupPage = lazy(() => import("../../features/accessibility/pages/InitialSetupPage"));
const AccessibilityPage = lazy(
  () => import("../../features/accessibility/pages/AccessibilityPage"),
);
const AccessibilitySettingsPage = lazy(
  () => import("../../features/accessibility/pages/AccessibilitySettingsPage"),
);

const ProfilePage = lazy(() => import("../../features/profile/pages/ProfilePage"));
const ChangePasswordPage = lazy(() => import("../../features/profile/pages/ChangePasswordPage"));
const DeleteAccountPage = lazy(() => import("../../features/profile/pages/DeleteAccountPage"));
const DevicesPage = lazy(() => import("../../features/profile/pages/DevicesPage"));

const SpacesPage = lazy(() => import("../../features/spaces/pages/SpacesPage"));
const JoinSpacePage = lazy(() => import("../../features/spaces/pages/JoinPage"));
const AccessRequestsPage = lazy(() => import("../../features/spaces/pages/AccessRequestsPage"));
const MembersPage = lazy(() => import("../../features/spaces/pages/MembersPage"));
const SpaceSettingsPage = lazy(() => import("../../features/spaces/pages/SpaceSettingsPage"));

const RecordingStartPage = lazy(() => import("../../features/recording/pages/RecordingStartPage"));
const SessionSetupPage = lazy(() => import("../../features/recording/pages/SessionSetupPage"));
const RecordingPage = lazy(() => import("../../features/recording/pages/RecordingPage"));
const SessionSavedPage = lazy(() => import("../../features/recording/pages/SessionSavedPage"));
const UploadAudioPage = lazy(() => import("../../features/recordings/pages/UploadAudioPage"));

const RecordingsPage = lazy(() => import("../../features/recordings/pages/RecordingsPage"));
const RecordingDetailsPage = lazy(
  () => import("../../features/recordings/pages/RecordingDetailsPage"),
);
const TranscriptPage = lazy(() => import("../../features/recordings/pages/TranscriptPage"));
const RecordingVisibilityPage = lazy(
  () => import("../../features/recordings/pages/RecordingVisibilityPage"),
);
const SummaryPage = lazy(() => import("../../features/recordings/pages/SummaryPage"));
const TrashPage = lazy(() => import("../../features/recordings/pages/TrashPage"));

const LiveNowPage = lazy(() => import("../../features/live/pages/LiveNowPage"));
const LiveRecordingPage = lazy(() => import("../../features/live/pages/LiveRecordingPage"));

const UsabilityTestPage = lazy(
  () => import("../../features/usability-test/pages/UsabilityTestPage"),
);

const AdminMetricsPage = lazy(() => import("../../features/admin/pages/AdminMetricsPage"));
const AdminUsersPage = lazy(() => import("../../features/admin/pages/AdminUsersPage"));
const AdminSpacesPage = lazy(() => import("../../features/admin/pages/AdminSpacesPage"));
const AdminRecordingsPage = lazy(() => import("../../features/admin/pages/AdminRecordingsPage"));
const AdminAuditPage = lazy(() => import("../../features/admin/pages/AdminAuditPage"));
const AdminQueuesPage = lazy(() => import("../../features/admin/pages/AdminQueuesPage"));

const notFound = <NotFoundPage />;

/** Página que exige sesión iniciada. */
const protectedPage = (page: ReactNode) => <ProtectedRoute>{page}</ProtectedRoute>;

/** Página del panel del superadmin. */
const adminPage = (page: ReactNode) => (
  <AdminRoute notFound={notFound}>
    <AdminLayout>{page}</AdminLayout>
  </AdminRoute>
);

export default function AppRoutes() {
  return (
    <Suspense fallback={<PageLoader fullScreen />}>
      <RecordingLeaveNotice />
      <Routes>
        {/* Acceso */}
        <Route path="/" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/verificar-correo" element={<VerifyEmailPage />} />
        <Route path="/olvide-contrasena" element={<ForgotPasswordPage />} />
        <Route path="/restablecer-contrasena" element={<ResetPasswordPage />} />
        <Route path="/setup" element={<InitialSetupPage />} />
        <Route path="/prueba" element={<UsabilityTestPage />} />
        <Route
          path="/roles"
          element={protectedPage(
            <SetupGate>
              <RoleSelectionPage />
            </SetupGate>,
          )}
        />

        {/* Cuenta */}
        <Route path="/profile" element={protectedPage(<ProfilePage />)} />
        <Route path="/profile/devices" element={protectedPage(<DevicesPage />)} />
        <Route path="/profile/delete-account" element={protectedPage(<DeleteAccountPage />)} />
        <Route path="/cambiar-contrasena" element={protectedPage(<ChangePasswordPage />)} />
        <Route path="/accessibility" element={protectedPage(<AccessibilityPage />)} />
        <Route
          path="/accessibility/settings"
          element={protectedPage(<AccessibilitySettingsPage />)}
        />

        {/* Reuniones */}
        <Route path="/spaces" element={protectedPage(<SpacesPage />)} />
        <Route path="/spaces/requests" element={protectedPage(<AccessRequestsPage />)} />
        <Route path="/spaces/join" element={protectedPage(<JoinSpacePage />)} />
        <Route path="/join/:code" element={protectedPage(<JoinSpacePage />)} />
        <Route path="/spaces/:spaceId/settings" element={protectedPage(<SpaceSettingsPage />)} />
        <Route path="/spaces/:spaceId/members" element={protectedPage(<MembersPage />)} />
        <Route path="/spaces/:spaceId/recordings" element={protectedPage(<RecordingsPage />)} />
        <Route
          path="/spaces/:spaceId/live/:recordingId"
          element={protectedPage(<LiveRecordingPage />)}
        />
        <Route path="/live" element={protectedPage(<LiveNowPage />)} />

        {/* Grabar */}
        <Route path="/recording/start" element={protectedPage(<RecordingStartPage />)} />
        <Route path="/recording/setup" element={protectedPage(<SessionSetupPage />)} />
        <Route path="/recording/live" element={protectedPage(<RecordingPage />)} />
        <Route path="/recording/saved" element={protectedPage(<SessionSavedPage />)} />
        <Route path="/recording/upload" element={protectedPage(<UploadAudioPage />)} />

        {/* Grabaciones */}
        <Route path="/recordings/:recordingId" element={protectedPage(<RecordingPage />)} />
        <Route
          path="/recordings/:recordingId/details"
          element={protectedPage(<RecordingDetailsPage />)}
        />
        <Route
          path="/recordings/:recordingId/transcript"
          element={protectedPage(<TranscriptPage />)}
        />
        <Route
          path="/recordings/:recordingId/visibility"
          element={protectedPage(<RecordingVisibilityPage />)}
        />
        <Route path="/recordings/:recordingId/summary" element={protectedPage(<SummaryPage />)} />
        <Route path="/trash" element={protectedPage(<TrashPage />)} />

        {/* Panel del superadmin */}
        <Route path="/admin" element={adminPage(<AdminMetricsPage />)} />
        <Route path="/admin/usuarios" element={adminPage(<AdminUsersPage />)} />
        <Route path="/admin/espacios" element={adminPage(<AdminSpacesPage />)} />
        <Route path="/admin/grabaciones" element={adminPage(<AdminRecordingsPage />)} />
        <Route path="/admin/auditoria" element={adminPage(<AdminAuditPage />)} />
        <Route path="/admin/colas" element={adminPage(<AdminQueuesPage />)} />

        <Route path="*" element={notFound} />
      </Routes>
    </Suspense>
  );
}
