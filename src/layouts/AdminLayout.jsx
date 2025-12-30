import { useState } from 'react';
import { Link, useLocation, useNavigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
    FaCrown, FaChartBar, FaBed, FaCalendarCheck, FaWalking,
    FaUser, FaSignOutAlt, FaBars, FaTimes, FaCog, FaHome,
    FaConciergeBell, FaMoneyBillWave, FaUsers, FaMoneyCheckAlt, FaFileAlt
} from 'react-icons/fa';

export default function AdminLayout() {
    const { user, logout } = useAuth();
    const location = useLocation();
    const navigate = useNavigate();
    const [sidebarOpen, setSidebarOpen] = useState(true);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const menuItems = [
        { path: '/admin', icon: <FaChartBar />, label: 'Dashboard', exact: true },
        { path: '/admin/habitaciones', icon: <FaBed />, label: 'Habitaciones' },
        { path: '/admin/reservas', icon: <FaCalendarCheck />, label: 'Reservas' },
        { path: '/admin/walkin', icon: <FaWalking />, label: 'Walk-In' },
        { path: '/admin/pagos', icon: <FaMoneyCheckAlt />, label: 'Verificar Pagos' },
        { path: '/admin/reportes', icon: <FaFileAlt />, label: 'Reportes' },
        { path: '/admin/usuarios', icon: <FaUsers />, label: 'Usuarios', adminOnly: true },
    ];

    const isActive = (path, exact = false) => {
        if (exact) return location.pathname === path;
        return location.pathname.startsWith(path);
    };

    return (
        <div className="min-h-screen bg-slate-900 flex">
            {/* Sidebar - Desktop */}
            <aside
                className={`${sidebarOpen ? 'w-64' : 'w-20'} hidden lg:flex flex-col bg-slate-950 border-r border-slate-800 transition-all duration-300`}
            >
                {/* Logo */}
                <div className="p-4 border-b border-slate-800">
                    <Link to="/admin" className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gradient-to-br from-amber-400 to-amber-600 rounded-xl flex items-center justify-center shadow-lg">
                            <FaCrown className="text-slate-900 text-xl" />
                        </div>
                        {sidebarOpen && (
                            <div>
                                <h1 className="text-white font-bold text-lg">El Silencio</h1>
                                <p className="text-slate-500 text-xs">Panel Admin</p>
                            </div>
                        )}
                    </Link>
                </div>

                {/* Navigation */}
                <nav className="flex-1 p-4 space-y-2">
                    {menuItems.map((item) => (
                        <Link
                            key={item.path}
                            to={item.path}
                            className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group
                ${isActive(item.path, item.exact)
                                    ? 'bg-gradient-to-r from-amber-500/20 to-amber-600/10 text-amber-400 border border-amber-500/30'
                                    : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
                                }`}
                        >
                            <span className={`text-xl ${isActive(item.path, item.exact) ? 'text-amber-400' : 'group-hover:text-amber-400'}`}>
                                {item.icon}
                            </span>
                            {sidebarOpen && <span className="font-medium">{item.label}</span>}
                        </Link>
                    ))}
                </nav>

                {/* Divider */}
                <div className="px-4">
                    <div className="border-t border-slate-800" />
                </div>

                {/* Bottom Links */}
                <div className="p-4 space-y-2">
                    <Link
                        to="/"
                        className="flex items-center gap-3 px-4 py-3 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800/50 transition-all"
                    >
                        <FaHome className="text-xl" />
                        {sidebarOpen && <span>Ir al Sitio</span>}
                    </Link>
                    <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-all"
                    >
                        <FaSignOutAlt className="text-xl" />
                        {sidebarOpen && <span>Cerrar Sesión</span>}
                    </button>
                </div>

                {/* Toggle Button */}
                <button
                    onClick={() => setSidebarOpen(!sidebarOpen)}
                    className="p-4 border-t border-slate-800 text-slate-400 hover:text-white transition-colors"
                >
                    <FaBars className={`text-xl mx-auto transition-transform ${sidebarOpen ? '' : 'rotate-180'}`} />
                </button>
            </aside>

            {/* Mobile Sidebar Overlay */}
            {mobileMenuOpen && (
                <div className="lg:hidden fixed inset-0 z-50 flex">
                    <div className="fixed inset-0 bg-black/60" onClick={() => setMobileMenuOpen(false)} />
                    <aside className="relative w-72 bg-slate-950 flex flex-col">
                        {/* Close button */}
                        <button
                            onClick={() => setMobileMenuOpen(false)}
                            className="absolute top-4 right-4 text-slate-400 hover:text-white"
                        >
                            <FaTimes className="text-xl" />
                        </button>

                        {/* Logo */}
                        <div className="p-4 border-b border-slate-800">
                            <Link to="/admin" className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-gradient-to-br from-amber-400 to-amber-600 rounded-xl flex items-center justify-center">
                                    <FaCrown className="text-slate-900 text-xl" />
                                </div>
                                <div>
                                    <h1 className="text-white font-bold text-lg">El Silencio</h1>
                                    <p className="text-slate-500 text-xs">Panel Admin</p>
                                </div>
                            </Link>
                        </div>

                        {/* Navigation */}
                        <nav className="flex-1 p-4 space-y-2">
                            {menuItems.map((item) => (
                                <Link
                                    key={item.path}
                                    to={item.path}
                                    onClick={() => setMobileMenuOpen(false)}
                                    className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all
                    ${isActive(item.path, item.exact)
                                            ? 'bg-gradient-to-r from-amber-500/20 to-amber-600/10 text-amber-400 border border-amber-500/30'
                                            : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
                                        }`}
                                >
                                    <span className="text-xl">{item.icon}</span>
                                    <span className="font-medium">{item.label}</span>
                                </Link>
                            ))}
                        </nav>

                        {/* Bottom */}
                        <div className="p-4 space-y-2 border-t border-slate-800">
                            <Link to="/" className="flex items-center gap-3 px-4 py-3 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800/50">
                                <FaHome className="text-xl" />
                                <span>Ir al Sitio</span>
                            </Link>
                            <button
                                onClick={handleLogout}
                                className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-red-400 hover:text-red-300 hover:bg-red-500/10"
                            >
                                <FaSignOutAlt className="text-xl" />
                                <span>Cerrar Sesión</span>
                            </button>
                        </div>
                    </aside>
                </div>
            )}

            {/* Main Content */}
            <div className="flex-1 flex flex-col min-h-screen">
                {/* Header */}
                <header className="bg-slate-950/80 backdrop-blur-xl border-b border-slate-800 sticky top-0 z-40">
                    <div className="flex items-center justify-between px-4 lg:px-8 h-16">
                        {/* Mobile menu button */}
                        <button
                            onClick={() => setMobileMenuOpen(true)}
                            className="lg:hidden text-slate-400 hover:text-white"
                        >
                            <FaBars className="text-xl" />
                        </button>

                        {/* Page Title - can be dynamic */}
                        <div className="hidden lg:block">
                            <h2 className="text-white font-semibold">
                                {menuItems.find(item => isActive(item.path, item.exact))?.label || 'Admin'}
                            </h2>
                        </div>

                        {/* User Info */}
                        <div className="flex items-center gap-4">
                            <div className="text-right hidden sm:block">
                                <p className="text-white text-sm font-medium">{user?.nombre || user?.username}</p>
                                <p className="text-slate-500 text-xs">{user?.rol}</p>
                            </div>
                            <div className="w-10 h-10 bg-gradient-to-br from-amber-400 to-amber-600 rounded-full flex items-center justify-center">
                                <FaUser className="text-slate-900" />
                            </div>
                        </div>
                    </div>
                </header>

                {/* Page Content */}
                <main className="flex-1 p-4 lg:p-8 overflow-auto">
                    <Outlet />
                </main>
            </div>
        </div>
    );
}
