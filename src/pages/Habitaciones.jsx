import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FaCrown, FaBed, FaWifi, FaTv, FaSnowflake, FaCoffee, FaShower, FaConciergeBell, FaSignInAlt, FaUserPlus, FaBars, FaHome, FaCheck, FaTimes, FaClock, FaCalendarDay, FaUpload, FaCamera } from 'react-icons/fa';

export default function Habitaciones() {
    const { isAuthenticated, getToken, user } = useAuth();
    const navigate = useNavigate();
    const [tipos, setTipos] = useState([]);
    const [loading, setLoading] = useState(true);

    // Modal de reserva
    const [showModal, setShowModal] = useState(false);
    const [tipoSeleccionado, setTipoSeleccionado] = useState(null);
    const [reservando, setReservando] = useState(false);
    const [mensaje, setMensaje] = useState(null);

    const [formData, setFormData] = useState({
        modalidad: 'HORAS', // HORAS o DIAS
        fechaEntrada: '',
        horaEntrada: '',
        duracionDias: 1,
        metodoPago: 'YAPE', // YAPE, PLIN, TRANSFERENCIA (sin EFECTIVO online)
        montoAdelanto: 0,
        evidencia: null
    });

    useEffect(() => {
        fetch('/api/habitaciones/tipos-disponibles')
            .then(res => res.ok ? res.json() : [])
            .then(data => setTipos(Array.isArray(data) ? data : []))
            .catch(() => setTipos([]))
            .finally(() => setLoading(false));
    }, []);

    const abrirModalReserva = (tipo) => {
        if (!isAuthenticated) {
            navigate('/login');
            return;
        }
        setTipoSeleccionado(tipo);
        setFormData({
            ...formData,
            fechaEntrada: new Date().toISOString().split('T')[0],
            horaEntrada: '',
            montoAdelanto: tipo.precio * 0.5 // 50% adelanto por defecto
        });
        setShowModal(true);
        setMensaje(null);
    };

    const calcularPrecio = () => {
        if (!tipoSeleccionado) return 0;
        if (formData.modalidad === 'HORAS') {
            return tipoSeleccionado.precio; // 12 horas = precio base
        } else {
            return tipoSeleccionado.precio * formData.duracionDias;
        }
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setFormData({ ...formData, evidencia: file });
        }
    };

    const handleReservar = async (e) => {
        e.preventDefault();
        setReservando(true);
        setMensaje(null);

        try {
            const formDataToSend = new FormData();
            formDataToSend.append('tipoHabitacion', tipoSeleccionado.tipo);
            formDataToSend.append('modalidad', formData.modalidad);
            formDataToSend.append('fechaEntrada', formData.fechaEntrada);
            formDataToSend.append('horaEntrada', formData.horaEntrada);
            formDataToSend.append('duracionDias', formData.modalidad === 'DIAS' ? formData.duracionDias : 1);
            formDataToSend.append('metodoPago', formData.metodoPago);
            // Calcular adelanto: 50% para ambas modalidades (HORAS y DIAS)
            const adelantoCalculado = calcularPrecio() * 0.5;
            formDataToSend.append('montoAdelanto', adelantoCalculado);
            if (formData.evidencia) {
                formDataToSend.append('evidencia', formData.evidencia);
            }

            // DEBUG: Ver el token que se está enviando
            const token = getToken();
            console.log('🔐 Token para reserva:', token ? `${token.substring(0, 20)}...` : 'NULL/UNDEFINED');
            console.log('👤 Usuario actual:', user);

            const res = await fetch('/api/reservas/reservar-cliente', {
                method: 'POST',
                headers: { 'Authorization': `Bearer ${token}` },
                body: formDataToSend
            });

            const data = await res.json();

            if (res.ok) {
                setMensaje({
                    tipo: 'success',
                    texto: `¡Reserva creada! ${data.habitacion?.tipo} #${data.habitacion?.numero}. Código: ${data.codigoReserva}`
                });
                setTimeout(() => {
                    setShowModal(false);
                    navigate('/dashboard');
                }, 2000);
            } else {
                setMensaje({ tipo: 'error', texto: data.message || 'Error al reservar' });
            }
        } catch (e) {
            setMensaje({ tipo: 'error', texto: 'Error de conexión' });
        } finally {
            setReservando(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-50">
            {/* Navbar */}
            <nav className="bg-slate-900 sticky top-0 z-50 border-b border-slate-800">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between items-center h-16">
                        <Link to="/" className="flex items-center gap-2">
                            <FaCrown className="text-amber-500 text-2xl" />
                            <span className="text-xl font-bold text-white">Hotel El Silencio</span>
                        </Link>

                        <div className="hidden md:flex items-center gap-6">
                            <Link to="/" className="flex items-center gap-2 text-slate-300 hover:text-amber-400 transition-colors">
                                <FaHome /> Inicio
                            </Link>
                            <Link to="/habitaciones" className="flex items-center gap-2 text-amber-400 font-medium">
                                <FaBed /> Habitaciones
                            </Link>

                            {isAuthenticated ? (
                                <div className="relative group">
                                    <button className="flex items-center gap-2 text-slate-300 hover:text-amber-400 transition-colors py-2">
                                        <div className="w-8 h-8 bg-amber-500 rounded-full flex items-center justify-center text-slate-900 font-bold">
                                            {user?.nombre?.charAt(0) || user?.username?.charAt(0) || 'U'}
                                        </div>
                                        <span>{user?.nombre || user?.username || 'Mi Cuenta'}</span>
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                        </svg>
                                    </button>

                                    {/* Dropdown Menu */}
                                    <div className="absolute right-0 top-full mt-1 w-48 bg-slate-900 border border-slate-700 rounded-xl shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50">
                                        <Link to="/dashboard" className="flex items-center gap-3 px-4 py-3 text-slate-300 hover:bg-slate-800 hover:text-amber-400 transition-colors rounded-t-xl">
                                            <FaBed /> Mis Reservas
                                        </Link>
                                        <Link to="/perfil" className="flex items-center gap-3 px-4 py-3 text-slate-300 hover:bg-slate-800 hover:text-amber-400 transition-colors">
                                            <FaConciergeBell /> Mi Perfil
                                        </Link>
                                        <button
                                            onClick={() => {
                                                localStorage.removeItem('token');
                                                localStorage.removeItem('user');
                                                window.location.href = '/';
                                            }}
                                            className="w-full flex items-center gap-3 px-4 py-3 text-red-400 hover:bg-slate-800 transition-colors rounded-b-xl"
                                        >
                                            <FaSignInAlt className="rotate-180" /> Cerrar Sesión
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                <div className="flex items-center gap-3">
                                    <Link to="/login" className="flex items-center gap-2 text-slate-300 hover:text-amber-400 transition-colors">
                                        <FaSignInAlt /> Iniciar Sesión
                                    </Link>
                                    <Link to="/registro" className="btn-primary text-sm py-2 px-4 flex items-center gap-2">
                                        <FaUserPlus /> Registrarse
                                    </Link>
                                </div>
                            )}
                        </div>

                        <button className="md:hidden text-white p-2">
                            <FaBars className="w-6 h-6" />
                        </button>
                    </div>
                </div>
            </nav>

            {/* Hero Section */}
            <section className="relative py-20 overflow-hidden">
                <div
                    className="absolute inset-0 bg-cover bg-center"
                    style={{
                        backgroundImage: `url('https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=1770&q=80')`
                    }}
                />
                <div className="absolute inset-0 bg-gradient-to-b from-slate-900/80 to-slate-900/90" />

                <div className="relative z-10 max-w-4xl mx-auto px-4 text-center">
                    <h1 className="text-4xl md:text-5xl font-bold text-white mb-4" style={{ fontFamily: "'Playfair Display', serif" }}>
                        Nuestras <span className="text-amber-400">Habitaciones</span>
                    </h1>
                    <p className="text-xl text-slate-300">
                        Elige el tipo de habitación ideal • Por horas o por días
                    </p>
                </div>
            </section>

            {/* Room Types Grid */}
            <section className="py-16 bg-slate-100">
                <div className="max-w-6xl mx-auto px-4">
                    {loading ? (
                        <div className="flex justify-center py-20">
                            <div className="animate-spin w-12 h-12 border-4 border-amber-500 border-t-transparent rounded-full"></div>
                        </div>
                    ) : tipos.length === 0 ? (
                        <div className="text-center py-20">
                            <FaBed className="text-6xl text-slate-300 mx-auto mb-4" />
                            <p className="text-slate-500 text-lg">No hay habitaciones disponibles</p>
                        </div>
                    ) : (
                        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                            {tipos.map((tipo, idx) => (
                                <RoomTypeCard
                                    key={idx}
                                    tipo={tipo}
                                    onReservar={() => abrirModalReserva(tipo)}
                                />
                            ))}
                        </div>
                    )}
                </div>
            </section>

            {/* CTA Section */}
            {!isAuthenticated && (
                <section className="py-16 bg-gradient-to-r from-slate-900 to-slate-800">
                    <div className="max-w-4xl mx-auto px-4 text-center">
                        <h2 className="text-3xl font-bold text-white mb-4">
                            ¿Listo para reservar?
                        </h2>
                        <p className="text-slate-300 mb-8">
                            Regístrate para hacer tu reserva online
                        </p>
                        <div className="flex flex-col sm:flex-row gap-4 justify-center">
                            <Link to="/registro" className="btn-primary text-lg py-3 px-8">
                                Crear Cuenta
                            </Link>
                            <Link to="/login" className="btn-secondary text-lg py-3 px-8 border-white/30 text-white hover:bg-white/10">
                                Ya tengo cuenta
                            </Link>
                        </div>
                    </div>
                </section>
            )}

            {/* Footer */}
            <footer className="bg-slate-950 text-slate-400 py-8">
                <div className="max-w-7xl mx-auto px-4 text-center">
                    <p>© 2025 Hotel El Silencio. Todos los derechos reservados.</p>
                </div>
            </footer>

            {/* Modal de Reserva */}
            {showModal && tipoSeleccionado && (
                <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
                    <div className="bg-slate-900 border border-slate-700 rounded-2xl p-6 w-full max-w-lg my-8">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-xl font-bold text-white">
                                Reservar {tipoSeleccionado.tipo}
                            </h3>
                            <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-white">
                                <FaTimes className="text-xl" />
                            </button>
                        </div>

                        {/* Mensaje */}
                        {mensaje && (
                            <div className={`mb-4 p-3 rounded-xl flex items-center gap-2 text-sm ${mensaje.tipo === 'success' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-red-500/20 text-red-400'}`}>
                                {mensaje.tipo === 'success' ? <FaCheck /> : <FaTimes />}
                                {mensaje.texto}
                            </div>
                        )}

                        <form onSubmit={handleReservar} className="space-y-4">
                            {/* Toggle Horas/Días */}
                            <div>
                                <label className="block text-sm text-slate-400 mb-2">Modalidad</label>
                                <div className="grid grid-cols-2 gap-2">
                                    <button
                                        type="button"
                                        onClick={() => setFormData({ ...formData, modalidad: 'HORAS' })}
                                        className={`py-3 rounded-xl font-medium flex items-center justify-center gap-2 transition-all ${formData.modalidad === 'HORAS' ? 'bg-amber-500 text-slate-900' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'}`}
                                    >
                                        <FaClock /> 12 Horas
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setFormData({ ...formData, modalidad: 'DIAS' })}
                                        className={`py-3 rounded-xl font-medium flex items-center justify-center gap-2 transition-all ${formData.modalidad === 'DIAS' ? 'bg-amber-500 text-slate-900' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'}`}
                                    >
                                        <FaCalendarDay /> Por Días
                                    </button>
                                </div>
                            </div>

                            {/* Fecha y Hora */}
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm text-slate-400 mb-2">Fecha</label>
                                    <input
                                        type="date"
                                        value={formData.fechaEntrada}
                                        onChange={(e) => setFormData({ ...formData, fechaEntrada: e.target.value })}
                                        min={new Date().toISOString().split('T')[0]}
                                        required
                                        className="w-full bg-slate-800 border border-slate-600 rounded-xl px-4 py-3 text-white focus:border-amber-500 focus:outline-none"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm text-slate-400 mb-2">Hora Entrada</label>
                                    <input
                                        type="time"
                                        value={formData.horaEntrada}
                                        onChange={(e) => setFormData({ ...formData, horaEntrada: e.target.value })}
                                        required
                                        className="w-full bg-slate-800 border border-slate-600 rounded-xl px-4 py-3 text-white focus:border-amber-500 focus:outline-none"
                                    />
                                </div>
                            </div>

                            {/* Duración días */}
                            {formData.modalidad === 'DIAS' && (
                                <div>
                                    <label className="block text-sm text-slate-400 mb-2">Cantidad de Días</label>
                                    <select
                                        value={formData.duracionDias}
                                        onChange={(e) => setFormData({ ...formData, duracionDias: parseInt(e.target.value) })}
                                        className="w-full bg-slate-800 border border-slate-600 rounded-xl px-4 py-3 text-white focus:border-amber-500 focus:outline-none"
                                    >
                                        {[1, 2, 3, 4, 5, 6, 7].map(d => (
                                            <option key={d} value={d}>{d} día{d > 1 ? 's' : ''}</option>
                                        ))}
                                    </select>
                                </div>
                            )}

                            {/* Precio */}
                            <div className="bg-slate-800/50 rounded-xl p-4">
                                <div className="flex justify-between text-slate-300 mb-2">
                                    <span>Precio Total:</span>
                                    <span className="text-xl font-bold text-amber-400">S/ {calcularPrecio()}</span>
                                </div>
                                <div className="flex justify-between text-slate-400 text-sm mb-2">
                                    <span>Adelanto Online (50%):</span>
                                    <span className="text-emerald-400 font-semibold">S/ {calcularPrecio() * 0.5}</span>
                                </div>
                                <div className="flex justify-between text-slate-400 text-sm">
                                    <span>Restante en Recepción:</span>
                                    <span className="text-amber-400 font-semibold">S/ {calcularPrecio() * 0.5}</span>
                                </div>
                                <p className="text-xs text-red-400 mt-2">
                                    ⚠️ Si no llegas 1 hora después de tu reserva, se cancela sin devolución
                                </p>
                            </div>

                            {/* Método de Pago - Para ambas modalidades */}
                            <>
                                <div>
                                    <label className="block text-sm text-slate-400 mb-2">Método de Pago del Adelanto (50%)</label>
                                    <select
                                        value={formData.metodoPago}
                                        onChange={(e) => setFormData({ ...formData, metodoPago: e.target.value })}
                                        className="w-full bg-slate-800 border border-slate-600 rounded-xl px-4 py-3 text-white focus:border-amber-500 focus:outline-none"
                                    >
                                        <option value="YAPE">Yape</option>
                                        <option value="PLIN">Plin</option>
                                        <option value="TRANSFERENCIA">Transferencia Bancaria</option>
                                    </select>
                                    <p className="text-xs text-slate-500 mt-1">El otro 50% lo pagas en recepción</p>
                                </div>

                                {/* Comprobante de pago - siempre requerido */}
                                <div>
                                    <label className="block text-sm text-slate-400 mb-2">
                                        📸 Tomar foto del comprobante
                                    </label>
                                    <div className="relative">
                                        <input
                                            type="file"
                                            accept="image/*"
                                            capture="environment"
                                            onChange={handleFileChange}
                                            required
                                            className="hidden"
                                            id="evidencia-input"
                                        />
                                        <label
                                            htmlFor="evidencia-input"
                                            className="flex items-center justify-center gap-2 w-full py-4 bg-slate-800 border border-dashed border-slate-600 rounded-xl text-slate-400 hover:border-amber-500 hover:text-amber-400 cursor-pointer transition-colors"
                                        >
                                            <FaCamera className="text-xl" />
                                            {formData.evidencia ? '✅ ' + formData.evidencia.name : 'Abrir cámara y tomar foto'}
                                        </label>
                                    </div>
                                    <p className="text-xs text-slate-500 mt-1">
                                        Toma foto al comprobante de S/ {calcularPrecio() * 0.5} (adelanto 50%)
                                    </p>
                                </div>
                            </>

                            {/* Nota */}
                            <p className="text-xs text-slate-500 text-center">
                                ⏰ Si no llegas 1 hora después de tu hora reservada, la reserva se cancelará automáticamente.
                            </p>

                            {/* Botón */}
                            <button
                                type="submit"
                                disabled={reservando}
                                className="w-full py-3 bg-gradient-to-r from-amber-400 to-amber-600 text-slate-900 font-semibold rounded-xl hover:from-amber-300 hover:to-amber-500 transition-all disabled:opacity-50"
                            >
                                {reservando ? 'Procesando...' :
                                    formData.modalidad === 'HORAS'
                                        ? `Reservar - Pagar S/ ${calcularPrecio()} al llegar`
                                        : `Confirmar Reserva - Adelanto S/ ${calcularPrecio() * 0.5}`
                                }
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

function RoomTypeCard({ tipo, onReservar }) {
    const images = {
        'SIMPLE': 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=600&q=80',
        'DOBLE': 'https://images.unsplash.com/photo-1591088398332-8a7791972843?auto=format&fit=crop&w=600&q=80',
        'SUITE': 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=600&q=80',
        'MATRIMONIAL': 'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=600&q=80',
    };

    const amenities = [
        { icon: <FaWifi />, label: 'Wi-Fi' },
        { icon: <FaTv />, label: 'TV' },
        { icon: <FaSnowflake />, label: 'A/C' },
        { icon: <FaCoffee />, label: 'Café' },
        { icon: <FaShower />, label: 'Baño' },
        { icon: <FaConciergeBell />, label: 'Servicio' },
    ];

    const disponible = tipo.hayDisponibles;

    return (
        <div className="bg-white rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-500 hover:-translate-y-2 group">
            {/* Image */}
            <div className="relative h-56 overflow-hidden">
                <img
                    src={tipo.imagenUrl || images[tipo.tipo.toUpperCase()] || images['SIMPLE']}
                    alt={tipo.tipo}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                />
                {/* Badge */}
                <div className={`absolute top-4 right-4 px-3 py-1 rounded-full text-sm font-semibold flex items-center gap-1 ${disponible ? 'bg-emerald-500 text-white' : 'bg-red-500 text-white'}`}>
                    {disponible ? <FaCheck /> : <FaTimes />}
                    {disponible ? `${tipo.disponibles} disponible(s)` : 'Agotado'}
                </div>
            </div>

            {/* Content */}
            <div className="p-6">
                <div className="flex justify-between items-start mb-4">
                    <div>
                        <h3 className="text-2xl font-bold text-slate-900">{tipo.tipo}</h3>
                        <p className="text-slate-500 text-sm">{tipo.descripcion || 'Comodidad excepcional'}</p>
                    </div>
                    <div className="text-right">
                        <p className="text-2xl font-bold text-amber-600">S/ {tipo.precio}</p>
                        <p className="text-xs text-slate-400">por 12 horas</p>
                    </div>
                </div>

                {/* Amenities */}
                <div className="flex flex-wrap gap-2 mb-4">
                    {amenities.slice(0, 4).map((amenity, idx) => (
                        <div key={idx} className="flex items-center gap-1 text-slate-500 text-xs">
                            <span className="text-amber-500">{amenity.icon}</span>
                            {amenity.label}
                        </div>
                    ))}
                </div>

                {/* Button */}
                {disponible ? (
                    <button
                        onClick={onReservar}
                        className="block w-full text-center bg-gradient-to-r from-amber-400 to-amber-600 text-slate-900 font-semibold py-3 rounded-xl hover:from-amber-300 hover:to-amber-500 transition-all"
                    >
                        Reservar Ahora
                    </button>
                ) : (
                    <button
                        disabled
                        className="block w-full text-center bg-slate-300 text-slate-500 font-semibold py-3 rounded-xl cursor-not-allowed"
                    >
                        No Disponible
                    </button>
                )}
            </div>
        </div>
    );
}
