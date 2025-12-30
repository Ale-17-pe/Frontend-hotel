import { NavLink, Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
    FaCrown,
    FaSearch,
    FaBed,
    FaUserPlus,
    FaTachometerAlt,
    FaSignOutAlt,
    FaBars,
    FaTimes,
    FaDesktop,
    FaUsers,
    FaCalendarAlt,
    FaFileInvoiceDollar,
    FaChartLine,
    FaBell,
    FaUserCircle,
    FaCog,
    FaExpand,
    FaCompress,
    FaMoon,
    FaSun,
    FaHotel,
    FaShieldAlt,
    FaQrcode,
    FaPhoneAlt,
    FaEnvelope
} from 'react-icons/fa';
import { useState, useEffect } from 'react';

export default function RecepcionLayoutPremium() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [fullscreen, setFullscreen] = useState(false);
    const [darkMode, setDarkMode] = useState(true);
    const [notifications, setNotifications] = useState([]);
    const [time, setTime] = useState(new Date());

    // Configuración del hotel
    const hotelInfo = {
        nombre: "Hotel El Silencio & Spa",
        telefono: "+51 1 234 5678",
        email: "recepcion@hotelsilencio.com",
        direccion: "Av. Principal 123, Lima"
    };

    // Actualizar hora
    useEffect(() => {
        const timer = setInterval(() => setTime(new Date()), 1000);
        return () => clearInterval(timer);
    }, []);

    // Simular notificaciones
    useEffect(() => {
        const mockNotifications = [
            { id: 1, type: 'warning', message: 'Check-out próximo: Hab 301 en 30 min', time: '10:30 AM' },
            { id: 2, type: 'info', message: 'Nueva reserva: Suite 501 para hoy', time: '09:45 AM' },
            { id: 3, type: 'success', message: 'Limpieza completada: Hab 205', time: '08:15 AM' }
        ];
        setNotifications(mockNotifications);
    }, []);

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const toggleFullscreen = () => {
        if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen();
            setFullscreen(true);
        } else {
            document.exitFullscreen();
            setFullscreen(false);
        }
    };

    const menuItems = [
        {
            path: '/recepcion',
            icon: FaTachometerAlt,
            label: 'Dashboard',
            end: true,
            description: 'Vista general del hotel'
        },
        {
            path: '/recepcion/buscar',
            icon: FaSearch,
            label: 'Buscar Reservas',
            description: 'Buscar y gestionar reservas'
        },
        {
            path: '/recepcion/walkin',
            icon: FaUserPlus,
            label: 'Check-in Walk-in',
            description: 'Registro de clientes directos'
        },
        {
            path: '/recepcion/habitaciones',
            icon: FaBed,
            label: 'Habitaciones',
            description: 'Estado y gestión de habitaciones'
        },
        {
            path: '/recepcion/clientes',
            icon: FaUsers,
            label: 'Clientes',
            description: 'Base de datos de clientes'
        },
        {
            path: '/recepcion/reservas',
            icon: FaCalendarAlt,
            label: 'Reservas',
            description: 'Calendario y reservas futuras'
        },
        {
            path: '/recepcion/facturacion',
            icon: FaFileInvoiceDollar,
            label: 'Facturación',
            description: 'Facturas y pagos'
        },
        {
            path: '/recepcion/estadisticas',
            icon: FaChartLine,
            label: 'Estadísticas',
            description: 'Reportes y métricas'
        },
        {
            path: '/recepcion/monitor',
            icon: FaDesktop,
            label: 'Monitor en Vivo',
            description: 'Estado de ocupación en tiempo real',
            badge: 'LIVE'
        },
    ];

    const quickActions = [
        { icon: FaUserPlus, label: 'Nuevo Check-in', color: 'emerald', path: '/recepcion/walkin' },
        { icon: FaBed, label: 'Ver Disponibilidad', color: 'blue', path: '/recepcion/habitaciones' },
        { icon: FaCalendarAlt, label: 'Nueva Reserva', color: 'purple', path: '/recepcion/reservas/nueva' },
        { icon: FaFileInvoiceDollar, label: 'Generar Factura', color: 'amber', path: '/recepcion/facturacion/nueva' },
    ];

    return (
        <div className={`min-h-screen flex transition-colors duration-300 ${darkMode ? 'bg-gradient-to-br from-slate-950 to-slate-900' : 'bg-gradient-to-br from-slate-100 to-slate-300'}`}>
            {/* Floating Notifications */}
            {notifications.length > 0 && (
                <div className="fixed top-4 right-4 z-50 space-y-2 max-w-sm">
                    {notifications.slice(0, 3).map(notif => (
                        <div
                            key={notif.id}
                            className={`backdrop-blur-lg border rounded-2xl p-4 shadow-2xl animate-slideIn ${notif.type === 'warning'
                                ? 'bg-amber-900/90 border-amber-500'
                                : notif.type === 'info'
                                    ? 'bg-blue-900/90 border-blue-500'
                                    : 'bg-emerald-900/90 border-emerald-500'
                                }`}
                        >
                            <div className="flex items-start justify-between">
                                <div className="flex-1">
                                    <p className={`text-sm font-medium ${notif.type === 'warning' ? 'text-amber-300' : notif.type === 'info' ? 'text-blue-300' : 'text-emerald-300'}`}>
                                        {notif.message}
                                    </p>
                                    <p className="text-xs text-slate-400 mt-1">{notif.time}</p>
                                </div>
                                <button
                                    onClick={() => setNotifications(prev => prev.filter(n => n.id !== notif.id))}
                                    className="ml-2 text-slate-400 hover:text-white"
                                >
                                    <FaTimes />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Sidebar Desktop Premium */}
            <aside className={`hidden lg:flex flex-col w-80 transition-all duration-300 ${darkMode ? 'bg-slate-900/80 backdrop-blur-xl border-r border-slate-800/50' : 'bg-white/80 backdrop-blur-xl border-r border-slate-200'}`}>
                {/* Logo y Header */}
                <div className="p-6 border-b border-slate-800/30">
                    <div className="flex items-center gap-4 mb-6">
                        <div className="relative">
                            <div className="absolute inset-0 bg-gradient-to-br from-amber-400 to-amber-600 rounded-full blur-lg"></div>
                            <div className="relative w-12 h-12 bg-gradient-to-br from-amber-400 to-amber-600 rounded-full flex items-center justify-center shadow-[0_0_30px_rgba(212,175,55,0.5)]">
                                <FaCrown className="text-slate-900 text-xl" />
                            </div>
                        </div>
                        <div>
                            <h1 className={`text-xl font-bold ${darkMode ? 'text-white' : 'text-slate-900'}`}>
                                Hotel El Silencio
                            </h1>
                            <div className="flex items-center gap-2">
                                <span className="text-xs px-2 py-1 bg-gradient-to-r from-amber-500/20 to-amber-600/10 text-amber-400 rounded-full">
                                    RECEPCIÓN PREMIUM
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Navegación Principal */}
                <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
                    <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 mb-3">
                        Navegación Principal
                    </div>

                    {menuItems.map((item) => {
                        const isActive = location.pathname === item.path ||
                            (item.end && location.pathname === item.path);

                        return (
                            <NavLink
                                key={item.path}
                                to={item.path}
                                end={item.end}
                                className={({ isActive }) => {
                                    const baseClasses = "group flex items-center justify-between px-4 py-3 rounded-xl transition-all duration-300";
                                    const activeClasses = darkMode
                                        ? "bg-gradient-to-r from-amber-500/20 to-amber-600/10 border border-amber-500/30 shadow-lg"
                                        : "bg-gradient-to-r from-amber-500/20 to-amber-600/10 border border-amber-500/30 shadow-lg";
                                    const inactiveClasses = darkMode
                                        ? "hover:bg-slate-800/50 hover:border-slate-700/50"
                                        : "hover:bg-slate-100/50 hover:border-slate-200/50";

                                    return `${baseClasses} ${isActive ? activeClasses : 'border-transparent'} ${inactiveClasses}`;
                                }}
                                title={item.description}
                            >
                                <div className="flex items-center gap-3">
                                    <div className={`p-2 rounded-lg ${darkMode ? 'bg-slate-800/50' : 'bg-slate-100/50'} group-hover:scale-110 transition-transform`}>
                                        <item.icon className={`
                                            text-lg transition-colors
                                            ${location.pathname === item.path
                                                ? 'text-amber-400'
                                                : darkMode
                                                    ? 'text-slate-400 group-hover:text-white'
                                                    : 'text-slate-600 group-hover:text-slate-900'}
                                        `} />
                                    </div>
                                    <div>
                                        <p className={`font-medium ${darkMode ? 'text-white' : 'text-slate-900'}`}>
                                            {item.label}
                                        </p>
                                        <p className="text-xs text-slate-500">
                                            {item.description}
                                        </p>
                                    </div>
                                </div>
                                {item.badge && (
                                    <span className="px-2 py-1 bg-gradient-to-r from-red-500 to-pink-500 text-white text-xs font-bold rounded-full animate-pulse">
                                        {item.badge}
                                    </span>
                                )}
                            </NavLink>
                        );
                    })}
                </nav>

                {/* Quick Actions */}
                <div className="p-4 border-t border-slate-800/30">
                    <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 mb-3">
                        Acciones Rápidas
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                        {quickActions.map((action, index) => (
                            <button
                                key={index}
                                onClick={() => navigate(action.path)}
                                className={`group flex flex-col items-center justify-center gap-2 p-3 rounded-xl transition-all duration-300 hover:scale-105 ${darkMode
                                    ? 'bg-slate-800/50 hover:bg-slate-800/70'
                                    : 'bg-white/50 hover:bg-white/70'
                                    }`}
                            >
                                <div className={`p-2 rounded-lg bg-${action.color}-500/20`}>
                                    <action.icon className={`text-lg text-${action.color}-400`} />
                                </div>
                                <span className={`text-xs font-medium ${darkMode ? 'text-slate-300' : 'text-slate-700'}`}>
                                    {action.label}
                                </span>
                            </button>
                        ))}
                    </div>
                </div>

                {/* User Panel y Configuración */}
                <div className="p-4 border-t border-slate-800/30 space-y-4">
                    {/* Información del Usuario */}
                    <div className="flex items-center gap-3 p-3 rounded-xl bg-gradient-to-r from-slate-800/50 to-slate-900/50">
                        <div className="relative">
                            <div className="absolute inset-0 bg-gradient-to-br from-amber-400 to-amber-600 rounded-full blur"></div>
                            <div className="relative w-12 h-12 bg-gradient-to-br from-amber-400 to-amber-600 rounded-full flex items-center justify-center">
                                <span className="font-bold text-slate-900 text-lg">
                                    {user?.nombre?.charAt(0) || 'R'}
                                </span>
                            </div>
                        </div>
                        <div className="flex-1">
                            <p className="font-bold text-white truncate">{user?.nombre || 'Recepcionista'}</p>
                            <p className="text-xs text-slate-400 truncate">{user?.email || 'recepcion@hotelsilencio.com'}</p>
                            <div className="flex items-center gap-1 mt-1">
                                <span className="px-2 py-0.5 bg-gradient-to-r from-blue-500/20 to-blue-600/10 text-blue-400 text-xs rounded-full">
                                    {user?.rol || 'Recepcionista'}
                                </span>
                                <span className="px-2 py-0.5 bg-gradient-to-r from-emerald-500/20 to-emerald-600/10 text-emerald-400 text-xs rounded-full">
                                    Activo
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Botones de Acción del Sistema */}
                    <div className="grid grid-cols-3 gap-2">
                        <button
                            onClick={toggleFullscreen}
                            className="flex flex-col items-center justify-center gap-1 p-2 rounded-xl bg-slate-800/30 hover:bg-slate-800/50 transition-colors"
                            title={fullscreen ? 'Salir pantalla completa' : 'Pantalla completa'}
                        >
                            {fullscreen ? <FaCompress className="text-slate-400" /> : <FaExpand className="text-slate-400" />}
                            <span className="text-xs text-slate-500">Pantalla</span>
                        </button>
                        <button
                            onClick={() => window.open('/pantalla', 'monitor', 'width=1920,height=1080,fullscreen=yes')}
                            className="flex flex-col items-center justify-center gap-1 p-2 rounded-xl bg-gradient-to-r from-blue-500/20 to-blue-600/10 hover:from-blue-500/30 hover:to-blue-600/20 transition-all"
                            title="Abrir monitor público"
                        >
                            <FaDesktop className="text-blue-400" />
                            <span className="text-xs text-blue-400">Monitor</span>
                        </button>
                    </div>

                    {/* Botón de Logout */}
                    <button
                        onClick={handleLogout}
                        className="w-full flex items-center justify-center gap-3 px-4 py-3 bg-gradient-to-r from-red-500/10 to-red-600/5 border border-red-500/30 text-red-400 rounded-xl hover:from-red-500/20 hover:to-red-600/10 hover:border-red-500/50 transition-all duration-300 group"
                    >
                        <FaSignOutAlt className="group-hover:rotate-180 transition-transform duration-500" />
                        <span className="font-medium">Cerrar Sesión</span>
                    </button>
                </div>
            </aside>

            {/* Mobile Header */}
            <div className="lg:hidden fixed top-0 left-0 right-0 z-50 backdrop-blur-xl border-b border-slate-800/50">
                <div className="flex items-center justify-between px-4 py-3 bg-slate-900/80">
                    <div className="flex items-center gap-3">
                        <button
                            onClick={() => setSidebarOpen(!sidebarOpen)}
                            className="p-2 rounded-lg bg-slate-800/50 text-white"
                        >
                            {sidebarOpen ? <FaTimes /> : <FaBars />}
                        </button>
                        <div className="flex items-center gap-2">
                            <div className="w-8 h-8 bg-gradient-to-br from-amber-400 to-amber-600 rounded-full flex items-center justify-center">
                                <FaCrown className="text-slate-900 text-sm" />
                            </div>
                            <div>
                                <p className="text-white font-bold text-sm">Recepción</p>
                                <p className="text-amber-400 text-xs">Premium</p>
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        <button
                            onClick={() => setDarkMode(!darkMode)}
                            className="p-2 rounded-lg bg-slate-800/50 text-amber-400"
                        >
                            {darkMode ? <FaSun /> : <FaMoon />}
                        </button>
                        <div className="relative">
                            <button className="p-2 rounded-lg bg-slate-800/50 text-white">
                                <FaBell />
                            </button>
                            {notifications.length > 0 && (
                                <span className="absolute -top-1 -right-1 w-5 h-5 bg-gradient-to-r from-red-500 to-pink-500 text-white text-xs rounded-full flex items-center justify-center">
                                    {notifications.length}
                                </span>
                            )}
                        </div>
                    </div>
                </div>

                {/* Reloj y Estado */}
                <div className="px-4 py-2 bg-gradient-to-r from-slate-800/50 to-slate-900/50">
                    <div className="flex items-center justify-between text-sm">
                        <div className="flex items-center gap-3">
                            <span className="text-white font-mono">
                                {time.toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit' })}
                            </span>
                            <span className="text-slate-400">
                                {time.toLocaleDateString('es-PE', { weekday: 'short', day: 'numeric', month: 'short' })}
                            </span>
                        </div>
                        <div className="flex items-center gap-2">
                            <FaShieldAlt className="text-emerald-400 text-xs" />
                            <span className="text-xs text-emerald-400">Sistema Seguro</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Mobile Sidebar */}
            {sidebarOpen && (
                <div className="lg:hidden fixed inset-0 z-40">
                    <div
                        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
                        onClick={() => setSidebarOpen(false)}
                    />
                    <aside className="absolute left-0 top-0 bottom-0 w-80 bg-gradient-to-b from-slate-900 to-slate-950 border-r border-slate-800/50 shadow-2xl overflow-y-auto">
                        {/* Header Mobile Sidebar */}
                        <div className="p-6 border-b border-slate-800/50">
                            <div className="flex items-center justify-between mb-6">
                                <div className="flex items-center gap-3">
                                    <div className="w-12 h-12 bg-gradient-to-br from-amber-400 to-amber-600 rounded-full flex items-center justify-center">
                                        <FaCrown className="text-slate-900 text-xl" />
                                    </div>
                                    <div>
                                        <h2 className="text-lg font-bold text-white">Hotel El Silencio</h2>
                                        <p className="text-xs text-amber-400">Panel de Recepción</p>
                                    </div>
                                </div>
                                <button
                                    onClick={() => setSidebarOpen(false)}
                                    className="p-2 rounded-lg bg-slate-800/50 text-white"
                                >
                                    <FaTimes />
                                </button>
                            </div>

                            {/* User Info Mobile */}
                            <div className="flex items-center gap-3 p-3 rounded-xl bg-gradient-to-r from-slate-800/50 to-slate-900/50">
                                <div className="w-10 h-10 bg-gradient-to-br from-amber-400 to-amber-600 rounded-full flex items-center justify-center font-bold text-slate-900">
                                    {user?.nombre?.charAt(0) || 'R'}
                                </div>
                                <div>
                                    <p className="font-bold text-white">{user?.nombre || 'Recepcionista'}</p>
                                    <p className="text-xs text-slate-400">Recepción</p>
                                </div>
                            </div>
                        </div>

                        {/* Navegación Mobile */}
                        <nav className="p-4 space-y-1">
                            {menuItems.map((item) => (
                                <NavLink
                                    key={item.path}
                                    to={item.path}
                                    end={item.end}
                                    onClick={() => setSidebarOpen(false)}
                                    className={({ isActive }) =>
                                        `flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${isActive
                                            ? 'bg-gradient-to-r from-amber-500/20 to-amber-600/10 border border-amber-500/30 text-amber-400'
                                            : 'text-slate-400 hover:bg-slate-800/50 hover:text-white'
                                        }`
                                    }
                                >
                                    <item.icon className="text-lg" />
                                    <div className="flex-1">
                                        <p>{item.label}</p>
                                        <p className="text-xs text-slate-500">{item.description}</p>
                                    </div>
                                    {item.badge && (
                                        <span className="px-2 py-1 bg-red-500 text-white text-xs font-bold rounded-full">
                                            {item.badge}
                                        </span>
                                    )}
                                </NavLink>
                            ))}
                        </nav>

                        {/* Quick Actions Mobile */}
                        <div className="p-4 border-t border-slate-800/50">
                            <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">
                                Acciones Rápidas
                            </h3>
                            <div className="grid grid-cols-2 gap-2">
                                {quickActions.map((action, index) => (
                                    <button
                                        key={index}
                                        onClick={() => {
                                            navigate(action.path);
                                            setSidebarOpen(false);
                                        }}
                                        className="flex flex-col items-center justify-center gap-2 p-3 rounded-xl bg-slate-800/30 hover:bg-slate-800/50 transition-colors"
                                    >
                                        <div className={`p-2 rounded-lg bg-${action.color}-500/20`}>
                                            <action.icon className={`text-lg text-${action.color}-400`} />
                                        </div>
                                        <span className="text-xs text-slate-300">{action.label}</span>
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Footer Mobile */}
                        <div className="p-4 border-t border-slate-800/50 space-y-3">
                            <div className="flex gap-2">
                                <button
                                    onClick={toggleFullscreen}
                                    className="flex-1 flex items-center justify-center gap-2 py-2 bg-slate-800/30 rounded-xl text-slate-400"
                                >
                                    {fullscreen ? <FaCompress /> : <FaExpand />}
                                    <span className="text-sm">Pantalla</span>
                                </button>
                                <button
                                    onClick={() => window.open('/pantalla', 'monitor', 'width=1920,height=1080,fullscreen=yes')}
                                    className="flex-1 flex items-center justify-center gap-2 py-2 bg-gradient-to-r from-blue-500/20 to-blue-600/10 rounded-xl text-blue-400"
                                >
                                    <FaDesktop />
                                    <span className="text-sm">Monitor</span>
                                </button>
                            </div>
                            <button
                                onClick={handleLogout}
                                className="w-full flex items-center justify-center gap-3 py-3 bg-gradient-to-r from-red-500/10 to-red-600/5 border border-red-500/30 text-red-400 rounded-xl"
                            >
                                <FaSignOutAlt />
                                <span>Cerrar Sesión</span>
                            </button>
                        </div>
                    </aside>
                </div>
            )}

            {/* Main Content Area */}
            <main className={`flex-1 transition-all duration-300 ${sidebarOpen ? 'lg:ml-0' : 'lg:ml-0'} overflow-auto`}>
                {/* Top Bar del Main Content */}
                <div className={`sticky top-0 z-40 backdrop-blur-xl border-b transition-colors duration-300 ${darkMode
                    ? 'border-slate-800/50 bg-slate-900/30'
                    : 'border-slate-200/50 bg-white/30'
                    }`}>
                    <div className="flex items-center justify-between px-6 py-4">
                        <div>
                            <h1 className={`text-2xl font-bold ${darkMode ? 'text-white' : 'text-slate-900'}`}>
                                {menuItems.find(item => location.pathname === item.path)?.label || 'Dashboard'}
                            </h1>
                            <p className={`text-sm ${darkMode ? 'text-slate-400' : 'text-slate-600'}`}>
                                {menuItems.find(item => location.pathname === item.path)?.description || 'Panel principal de recepción'}
                            </p>
                        </div>

                        <div className="flex items-center gap-4">
                            {/* Indicador de Estado del Sistema */}
                            <div className="hidden lg:flex items-center gap-2 px-3 py-2 rounded-xl bg-gradient-to-r from-emerald-500/10 to-emerald-600/5 border border-emerald-500/20">
                                <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse"></div>
                                <span className="text-sm text-emerald-400">Sistema en línea</span>
                            </div>

                            {/* Botón de Notificaciones */}
                            <button className="relative p-2 rounded-xl bg-slate-800/30 hover:bg-slate-800/50 transition-colors">
                                <FaBell className={`text-lg ${darkMode ? 'text-slate-400' : 'text-slate-600'}`} />
                                {notifications.length > 0 && (
                                    <span className="absolute -top-1 -right-1 w-5 h-5 bg-gradient-to-r from-red-500 to-pink-500 text-white text-xs rounded-full flex items-center justify-center">
                                        {notifications.length}
                                    </span>
                                )}
                            </button>
                        </div>
                    </div>
                </div>

                {/* Contenido Principal */}
                <div className={`p-6 transition-colors duration-300 min-h-[calc(100vh-80px)] ${darkMode ? 'bg-slate-950/20' : 'bg-slate-50/50'
                    }`}>
                    <div className={`rounded-2xl transition-colors duration-300 ${darkMode ? 'bg-slate-900/30' : 'bg-white/30'
                        }`}>
                        <Outlet />
                    </div>
                </div>
            </main>
        </div>
    );
}

// Estilos CSS personalizados
const styles = `
@keyframes slideIn {
    from { transform: translateX(100px); opacity: 0; }
    to { transform: translateX(0); opacity: 1; }
}
@keyframes pulse {
    0%, 100% { opacity: 1; }
    50% { opacity: 0.5; }
}
.animate-slideIn {
    animation: slideIn 0.3s ease-out;
}
.animate-pulse {
    animation: pulse 2s ease-in-out infinite;
}
`;

// Inyectar estilos
if (typeof document !== 'undefined') {
    const styleSheet = document.createElement("style");
    styleSheet.innerText = styles;
    document.head.appendChild(styleSheet);
}