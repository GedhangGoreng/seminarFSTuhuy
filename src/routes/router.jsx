import { createBrowserRouter, Navigate } from 'react-router-dom';
import AdminLayout from '../layouts/AdminLayout';
import ParticipantLayout from '../layouts/ParticipantLayout';
import PublicLayout from '../layouts/PublicLayout';

import AdminCategoriesPage from '../pages/admin/AdminCategoriesPage';
import AdminCertificatesPage from '../pages/admin/AdminCertificatesPage';
import AdminDashboardPage from '../pages/admin/AdminDashboardPage';
import AdminEventsPage from '../pages/admin/AdminEventsPage';
import AdminPapersPage from '../pages/admin/AdminPapersPage';
import AdminParticipantsPage from '../pages/admin/AdminParticipantsPage';
import AdminRegistrationsPage from '../pages/admin/AdminRegistrationsPage';
import AdminReportsPage from '../pages/admin/AdminReportsPage';
import AdminReviewsPage from '../pages/admin/AdminReviewsPage';
import AdminSchedulesPage from '../pages/admin/AdminSchedulesPage';
import AdminSpeakersPage from '../pages/admin/AdminSpeakersPage';
import AdminUsersPage from '../pages/admin/AdminUsersPage';

import ETicketPage from '../pages/participant/ETicketPage';
import MyRegistrationsPage from '../pages/participant/MyRegistrationsPage';
import ParticipantCertificatesPage from '../pages/participant/ParticipantCertificatesPage';
import ParticipantDashboardPage from '../pages/participant/ParticipantDashboardPage';
import ParticipantHistoryPage from '../pages/participant/ParticipantHistoryPage';
import ParticipantNotificationsPage from '../pages/participant/ParticipantNotificationsPage';
import ParticipantPapersPage from '../pages/participant/ParticipantPapersPage';
import ParticipantProfilePage from '../pages/participant/ParticipantProfilePage';
import RegisterEventPage from '../pages/participant/RegisterEventPage';

import EventDetailPage from '../pages/public/EventDetailPage';
import EventsPage from '../pages/public/EventsPage';
import ForbiddenPage from '../pages/public/ForbiddenPage';
import LandingPage from '../pages/public/LandingPage';
import LoginPage from '../pages/public/LoginPage';
import NotFoundPage from '../pages/public/NotFoundPage';
import RegisterPage from '../pages/public/RegisterPage';
import SpeakersPage from '../pages/public/SpeakersPage';

import ProtectedRoute from './ProtectedRoute';

export const router = createBrowserRouter([
  {
    element: <PublicLayout />,
    children: [
      { path: '/', element: <LandingPage /> },
      { path: '/events', element: <EventsPage /> },
      { path: '/events/:id', element: <EventDetailPage /> },
      { path: '/speakers', element: <SpeakersPage /> },
      { path: '/403', element: <ForbiddenPage /> },
    ],
  },
  { path: '/login', element: <LoginPage /> },
  { path: '/register', element: <RegisterPage /> },
  {
    path: '/participant',
    element: <ProtectedRoute allowedRoles={['peserta']} />,
    children: [
      {
        element: <ParticipantLayout />,
        children: [
          { index: true, element: <Navigate to="/participant/dashboard" replace /> },
          { path: 'dashboard', element: <ParticipantDashboardPage /> },
          { path: 'register', element: <RegisterEventPage /> },
          { path: 'register/:eventId', element: <RegisterEventPage /> },
          { path: 'registrations', element: <MyRegistrationsPage /> },
          { path: 'papers', element: <ParticipantPapersPage /> },
          { path: 'tickets', element: <ETicketPage /> },
          { path: 'tickets/:registrationId', element: <ETicketPage /> },
          { path: 'certificates', element: <ParticipantCertificatesPage /> },
          { path: 'history', element: <ParticipantHistoryPage /> },
          { path: 'profile', element: <ParticipantProfilePage /> },
          { path: 'notifications', element: <ParticipantNotificationsPage /> },
        ],
      },
    ],
  },
  {
    path: '/admin',
    element: <ProtectedRoute allowedRoles={['admin']} />,
    children: [
      {
        element: <AdminLayout />,
        children: [
          { index: true, element: <Navigate to="/admin/dashboard" replace /> },
          { path: 'dashboard', element: <AdminDashboardPage /> },
          { path: 'events', element: <AdminEventsPage /> },
          { path: 'categories', element: <AdminCategoriesPage /> },
          { path: 'speakers', element: <AdminSpeakersPage /> },
          { path: 'schedules', element: <AdminSchedulesPage /> },
          { path: 'participants', element: <AdminParticipantsPage /> },
          { path: 'registrations', element: <AdminRegistrationsPage /> },
          { path: 'papers', element: <AdminPapersPage /> },
          { path: 'certificates', element: <AdminCertificatesPage /> },
          { path: 'reports', element: <AdminReportsPage /> },
          { path: 'users', element: <AdminUsersPage /> },
          { path: 'reviews', element: <AdminReviewsPage /> },
        ],
      },
    ],
  },
  {
    element: <PublicLayout />,
    children: [{ path: '*', element: <NotFoundPage /> }],
  },
]);
