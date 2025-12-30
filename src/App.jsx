import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import Habitaciones from './pages/Habitaciones';
import MisReservas from './pages/MisReservas';
import Perfil from './pages/Perfil';
// Admin
import AdminLayout from './layouts/AdminLayout';
import AdminDashboard from './pages/admin/AdminDashboard';
import GestionHabitaciones from './pages/admin/GestionHabitaciones';
import GestionReservas from './pages/admin/GestionReservas';
import WalkIn from './pages/admin/WalkIn';
import GestionUsuarios from './pages/admin/GestionUsuarios';
import VerificarPagos from './pages/admin/VerificarPagos';
import Reportes from './pages/admin/Reportes';
// Recepcion
import RecepcionLayout from './layouts/RecepcionLayout';
import RecepcionDashboard from './pages/recepcion/RecepcionDashboard';
import BuscarReserva from './pages/recepcion/BuscarReserva';
import WalkInRecepcion from './pages/recepcion/WalkInRecepcion';
import EstadoHabitaciones from './pages/recepcion/EstadoHabitaciones';
import MonitorOcupacion from './pages/recepcion/MonitorOcupacion';
import PantallaPublica from './pages/PantallaPublica';
import './index.css';

function ProtectedRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <div className="animate-spin w-12 h-12 border-4 border-amber-500 border-t-transparent rounded-full"></div>
      </div>
    );
  }

  return isAuthenticated ? children : <Navigate to="/login" replace />;
}

function AdminRoute({ children }) {
  const { isAuthenticated, user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <div className="animate-spin w-12 h-12 border-4 border-amber-500 border-t-transparent rounded-full"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // Solo ADMINISTRADOR puede acceder
  if (user?.rol !== 'ADMINISTRADOR') {
    return <Navigate to="/recepcion" replace />;
  }

  return children;
}

function RecepcionistaRoute({ children }) {
  const { isAuthenticated, user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <div className="animate-spin w-12 h-12 border-4 border-amber-500 border-t-transparent rounded-full"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // RECEPCIONISTA y ADMINISTRADOR pueden acceder
  const allowedRoles = ['ADMINISTRADOR', 'RECEPCIONISTA'];
  if (!allowedRoles.includes(user?.rol)) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}

function PublicRoute({ children }) {
  const { isAuthenticated, user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <div className="animate-spin w-12 h-12 border-4 border-amber-500 border-t-transparent rounded-full"></div>
      </div>
    );
  }

  if (isAuthenticated) {
    // Redirigir según el rol
    if (user?.rol === 'ADMINISTRADOR') {
      return <Navigate to="/admin" replace />;
    }
    if (user?.rol === 'RECEPCIONISTA') {
      return <Navigate to="/recepcion" replace />;
    }
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Páginas Públicas */}
          <Route path="/" element={<Home />} />
          <Route path="/habitaciones" element={<Habitaciones />} />
          <Route path="/pantalla" element={<PantallaPublica />} />

          {/* Auth */}
          <Route path="/login" element={
            <PublicRoute>
              <Login />
            </PublicRoute>
          } />
          <Route path="/registro" element={
            <PublicRoute>
              <Register />
            </PublicRoute>
          } />
          <Route path="/recuperar-password" element={
            <PublicRoute>
              <ForgotPassword />
            </PublicRoute>
          } />

          {/* Cliente */}
          <Route path="/dashboard" element={
            <ProtectedRoute>
              <MisReservas />
            </ProtectedRoute>
          } />
          <Route path="/mis-reservas" element={
            <ProtectedRoute>
              <MisReservas />
            </ProtectedRoute>
          } />
          <Route path="/perfil" element={
            <ProtectedRoute>
              <Perfil />
            </ProtectedRoute>
          } />

          {/* Admin Panel */}
          <Route path="/admin" element={
            <AdminRoute>
              <AdminLayout />
            </AdminRoute>
          }>
            <Route index element={<AdminDashboard />} />
            <Route path="habitaciones" element={<GestionHabitaciones />} />
            <Route path="reservas" element={<GestionReservas />} />
            <Route path="walkin" element={<WalkIn />} />
            <Route path="pagos" element={<VerificarPagos />} />
            <Route path="reportes" element={<Reportes />} />
            <Route path="usuarios" element={<GestionUsuarios />} />
          </Route>

          {/* Recepcion Panel */}
          <Route path="/recepcion" element={
            <RecepcionistaRoute>
              <RecepcionLayout />
            </RecepcionistaRoute>
          }>
            <Route index element={<RecepcionDashboard />} />
            <Route path="buscar" element={<BuscarReserva />} />
            <Route path="walkin" element={<WalkInRecepcion />} />
            <Route path="habitaciones" element={<EstadoHabitaciones />} />
            <Route path="monitor" element={<MonitorOcupacion />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;

