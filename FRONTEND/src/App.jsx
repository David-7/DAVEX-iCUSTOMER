import { Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { useAuth } from './contexts/AuthContext';

// Pages
import LoginPage from './pages/LoginPage';
import TrackTicketPage from './pages/TrackTicketPage';

// Layouts
import DashboardLayout from './layouts/DashboardLayout';

// Middleware
import ProtectedRoute from './middleware/ProtectedRoute';

// Admin
import AdminDashboard from './dashboards/admin/AdminDashboard';
import UserManagement from './dashboards/admin/UserManagement';
import AdminTickets from './dashboards/admin/AdminTickets';
import DepartmentManagement from './dashboards/admin/DepartmentManagement';
import QueueMonitor from './dashboards/admin/QueueMonitor';
import ActivityLogs from './dashboards/admin/ActivityLogs';

// Receptionist
import ReceptionistDashboard from './dashboards/receptionist/ReceptionistDashboard';
import RegisterCustomer from './dashboards/receptionist/RegisterCustomer';
import ReceptionistTickets from './dashboards/receptionist/ReceptionistTickets';

// Agent
import AgentDashboard from './dashboards/agent/AgentDashboard';
import AgentQueue from './dashboards/agent/AgentQueue';
import AgentMyTickets from './dashboards/agent/AgentMyTickets';

// Moderator
import ModeratorDisplay from './dashboards/moderator/ModeratorDisplay';

// Supervisor
import SupervisorDashboard from './dashboards/supervisor/SupervisorDashboard';
import SupervisorQueue from './dashboards/supervisor/SupervisorQueue';
import SupervisorAgents from './dashboards/supervisor/SupervisorAgents';
import SupervisorTickets from './dashboards/supervisor/SupervisorTickets';
import SupervisorAnalytics from './dashboards/supervisor/SupervisorAnalytics';

const App = () => {
  const { isAuthenticated, user } = useAuth();

  const roleRoutes = {
    admin: '/admin',
    receptionist: '/receptionist',
    support_agent: '/agent',
    moderator: '/moderator',
    supervisor: '/supervisor',
  };

  return (
    <>
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: '#10182B',
            color: '#fff',
            border: '1px solid rgba(30, 144, 255, 0.2)',
          },
        }}
      />

      <Routes>
        {/* Public Routes */}
        <Route
          path="/login"
          element={
            isAuthenticated && user
              ? <Navigate to={roleRoutes[user.role] || '/login'} replace />
              : <LoginPage />
          }
        />
        <Route path="/track" element={<TrackTicketPage />} />

        {/* Admin Routes */}
        <Route path="/admin" element={<ProtectedRoute allowedRoles={['admin']}><DashboardLayout><AdminDashboard /></DashboardLayout></ProtectedRoute>} />
        <Route path="/admin/users" element={<ProtectedRoute allowedRoles={['admin']}><DashboardLayout><UserManagement /></DashboardLayout></ProtectedRoute>} />
        <Route path="/admin/tickets" element={<ProtectedRoute allowedRoles={['admin']}><DashboardLayout><AdminTickets /></DashboardLayout></ProtectedRoute>} />
        <Route path="/admin/departments" element={<ProtectedRoute allowedRoles={['admin']}><DashboardLayout><DepartmentManagement /></DashboardLayout></ProtectedRoute>} />
        <Route path="/admin/queue" element={<ProtectedRoute allowedRoles={['admin']}><DashboardLayout><QueueMonitor /></DashboardLayout></ProtectedRoute>} />
        <Route path="/admin/logs" element={<ProtectedRoute allowedRoles={['admin']}><DashboardLayout><ActivityLogs /></DashboardLayout></ProtectedRoute>} />

        {/* Receptionist Routes */}
        <Route path="/receptionist" element={<ProtectedRoute allowedRoles={['receptionist']}><DashboardLayout><ReceptionistDashboard /></DashboardLayout></ProtectedRoute>} />
        <Route path="/receptionist/register" element={<ProtectedRoute allowedRoles={['receptionist']}><DashboardLayout><RegisterCustomer /></DashboardLayout></ProtectedRoute>} />
        <Route path="/receptionist/tickets" element={<ProtectedRoute allowedRoles={['receptionist']}><DashboardLayout><ReceptionistTickets /></DashboardLayout></ProtectedRoute>} />
        <Route path="/receptionist/queue" element={<ProtectedRoute allowedRoles={['receptionist']}><DashboardLayout><QueueMonitor /></DashboardLayout></ProtectedRoute>} />

        {/* Support Agent Routes */}
        <Route path="/agent" element={<ProtectedRoute allowedRoles={['support_agent']}><DashboardLayout><AgentDashboard /></DashboardLayout></ProtectedRoute>} />
        <Route path="/agent/queue" element={<ProtectedRoute allowedRoles={['support_agent']}><DashboardLayout><AgentQueue /></DashboardLayout></ProtectedRoute>} />
        <Route path="/agent/my-tickets" element={<ProtectedRoute allowedRoles={['support_agent']}><DashboardLayout><AgentMyTickets /></DashboardLayout></ProtectedRoute>} />

        {/* Moderator Route */}
        <Route path="/moderator" element={<ProtectedRoute allowedRoles={['moderator']}><ModeratorDisplay /></ProtectedRoute>} />

        {/* Supervisor Routes */}
        <Route path="/supervisor" element={<ProtectedRoute allowedRoles={['supervisor']}><DashboardLayout><SupervisorDashboard /></DashboardLayout></ProtectedRoute>} />
        <Route path="/supervisor/queue" element={<ProtectedRoute allowedRoles={['supervisor']}><DashboardLayout><SupervisorQueue /></DashboardLayout></ProtectedRoute>} />
        <Route path="/supervisor/agents" element={<ProtectedRoute allowedRoles={['supervisor']}><DashboardLayout><SupervisorAgents /></DashboardLayout></ProtectedRoute>} />
        <Route path="/supervisor/tickets" element={<ProtectedRoute allowedRoles={['supervisor']}><DashboardLayout><SupervisorTickets /></DashboardLayout></ProtectedRoute>} />
        <Route path="/supervisor/analytics" element={<ProtectedRoute allowedRoles={['supervisor']}><DashboardLayout><SupervisorAnalytics /></DashboardLayout></ProtectedRoute>} />

        {/* Default redirect */}
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </>
  );
};

export default App;
