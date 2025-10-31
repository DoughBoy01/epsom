import { useEffect, Suspense, lazy } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

import LoadingScreen from './components/common/LoadingScreen';
import ProtectedRoute from './components/auth/ProtectedRoute';
import { useAuthStore } from './stores/authStore';

// Lazy-loaded components
const Login = lazy(() => import('./pages/auth/Login'));
const Register = lazy(() => import('./pages/auth/Register'));
const ForgotPassword = lazy(() => import('./pages/auth/ForgotPassword'));
const Dashboard = lazy(() => import('./pages/dashboard/Dashboard'));
const ActivityFeed = lazy(() => import('./pages/activity/ActivityFeed'));
const Calendar = lazy(() => import('./pages/calendar/Calendar'));
const Messaging = lazy(() => import('./pages/messaging/Messaging'));
const StudentInfo = lazy(() => import('./pages/student/StudentInfo'));
const Resources = lazy(() => import('./pages/resources/Resources'));
const Gallery = lazy(() => import('./pages/gallery/Gallery')); 
const AskUs = lazy(() => import('./pages/ask/AskUs')); 
const Settings = lazy(() => import('./pages/settings/Settings'));
const NotFound = lazy(() => import('./pages/NotFound'));
const AskDebug = lazy(() => import('./pages/debug/AskDebug'));

// Admin components
const AdminLayout = lazy(() => import('./pages/admin/AdminLayout'));
const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard'));
const CampManagement = lazy(() => import('./pages/admin/camps/CampManagement'));
const EventManagement = lazy(() => import('./pages/admin/events/EventManagement'));
const StudentManagement = lazy(() => import('./pages/admin/students/StudentManagement'));
const MediaManagement = lazy(() => import('./pages/admin/media/MediaManagement'));
const ActivityManagement = lazy(() => import('./pages/admin/activities/ActivityManagement'));
const WellnessManagement = lazy(() => import('./pages/admin/wellness/WellnessManagement'));
const ResourceManagement = lazy(() => import('./pages/admin/resources/ResourceManagement'));
const AlertManagement = lazy(() => import('./pages/admin/alerts/AlertManagement'));
const AdminSettings = lazy(() => import('./pages/admin/settings/AdminSettings'));
const UserManagement = lazy(() => import('./pages/admin/users/UserManagement'));

function App() {
  const { initialized, initialize } = useAuthStore();
  const { i18n } = useTranslation();

  useEffect(() => {
    // Initialize auth
    initialize();
    
    // Detect and set initial language
    const savedLanguage = localStorage.getItem('language');
    if (savedLanguage) {
      i18n.changeLanguage(savedLanguage);
    }
  }, [initialize, i18n]);

  if (!initialized) {
    return <LoadingScreen />;
  }

  return (
    <Suspense fallback={<LoadingScreen />}>
      <Routes>
        {/* Public routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        
        {/* Protected routes */}
        <Route element={<ProtectedRoute />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/activities" element={<ActivityFeed />} />
          <Route path="/calendar" element={<Calendar />} />
          <Route path="/messaging" element={<Messaging />} />
          <Route path="/student" element={<StudentInfo />} />
          <Route path="/resources" element={<Resources />} />
          <Route path="/gallery" element={<Gallery />} /> 
          <Route path="/ask" element={<AskUs />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="/debug/ask" element={<AskDebug />} />
        </Route>
        
        {/* Admin routes */}
        <Route element={<AdminLayout />}>
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/admin/camps" element={<CampManagement />} />
          <Route path="/admin/events" element={<EventManagement />} />
          <Route path="/admin/students" element={<StudentManagement />} />
          <Route path="/admin/media" element={<MediaManagement />} />
          <Route path="/admin/activities" element={<ActivityManagement />} />
          <Route path="/admin/wellness" element={<WellnessManagement />} />
          <Route path="/admin/resources" element={<ResourceManagement />} />
          <Route path="/admin/alerts" element={<AlertManagement />} />
          <Route path="/admin/settings" element={<AdminSettings />} />
          <Route path="/admin/users" element={<UserManagement />} />
        </Route>
        
        {/* Fallback routes */}
        <Route path="/404" element={<NotFound />} />
        <Route path="*" element={<Navigate to="/404" replace />} />
      </Routes>
    </Suspense>
  );
}

export default App;