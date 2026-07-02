import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from '@/components/ProtectedRoute';
import AdminRoute from '@/components/AdminRoute';
import SignInPage from '@/pages/SignInPage';
import SignUpPage from '@/pages/SignUpPage';
import EventsPage from '@/pages/EventsPage';
import EventDetailPage from '@/pages/EventDetailPage';
import EnrollmentsPage from '@/pages/EnrollmentsPage';
import AdminEventsPage from '@/pages/admin/AdminEventsPage';
import AdminEventFormPage from '@/pages/admin/AdminEventFormPage';
import AdminActivitiesPage from '@/pages/admin/AdminActivitiesPage';
import AdminActivityFormPage from '@/pages/admin/AdminActivityFormPage';

export default function App() {
  return (
    <Routes>
      <Route path="/sign-in" element={<SignInPage />} />
      <Route path="/sign-up" element={<SignUpPage />} />

      <Route
        path="/events"
        element={
          <ProtectedRoute>
            <EventsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/events/:id"
        element={
          <ProtectedRoute>
            <EventDetailPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/enrollments"
        element={
          <ProtectedRoute>
            <EnrollmentsPage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin/events"
        element={
          <AdminRoute>
            <AdminEventsPage />
          </AdminRoute>
        }
      />
      <Route
        path="/admin/events/new"
        element={
          <AdminRoute>
            <AdminEventFormPage />
          </AdminRoute>
        }
      />
      <Route
        path="/admin/events/:id/edit"
        element={
          <AdminRoute>
            <AdminEventFormPage />
          </AdminRoute>
        }
      />
      <Route
        path="/admin/events/:id/activities"
        element={
          <AdminRoute>
            <AdminActivitiesPage />
          </AdminRoute>
        }
      />
      <Route
        path="/admin/events/:eventId/activities/new"
        element={
          <AdminRoute>
            <AdminActivityFormPage />
          </AdminRoute>
        }
      />
      <Route
        path="/admin/activities/:activityId/edit"
        element={
          <AdminRoute>
            <AdminActivityFormPage />
          </AdminRoute>
        }
      />

      <Route path="*" element={<Navigate to="/sign-in" replace />} />
    </Routes>
  );
}
