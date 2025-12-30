import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { authApi } from '../services/api';
import { FaCrown, FaStar, FaHotel, FaUser, FaKey, FaLock, FaIdCard, FaEnvelope, FaPhone, FaUserLock, FaAt, FaAddressCard, FaMobileAlt, FaSignature, FaEye, FaEyeSlash, FaArrowLeft } from 'react-icons/fa';

export default function Register() {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    const [formData, setFormData] = useState({
        username: '',
        password: '',
        nombre: '',
        apellido: '',
        dni: '',
        email: '',
        telefono: ''
    });

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            await authApi.register(formData);
            setSuccess(true);
            setTimeout(() => navigate('/login'), 2000);
        } catch (err) {
            setError(err.response?.data?.message || 'Error al registrar usuario');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div
            className="min-h-screen flex items-center justify-center p-4 py-10"
            style={{
                background: `linear-gradient(rgba(10, 23, 78, 0.85), rgba(10, 23, 78, 0.95)),
                     url('https://images.unsplash.com/photo-1566073771259-6a8506099945?ixlib=rb-4.0.3&auto=format&fit=crop&w=1350&q=80') no-repeat center center fixed`,
                backgroundSize: 'cover'
            }}
        >
            {/* Decorative Elements */}
            <div className="fixed top-[-40px] right-[-40px] text-amber-500/5 text-[200px] rotate-[15deg]">
                <FaCrown />
            </div>
            <div className="fixed bottom-[-50px] left-[-50px] text-amber-500/5 text-[180px] rotate-[-10deg]">
                <FaStar />
            </div>

            {/* Register Card */}
            <div className="relative w-full max-w-xl bg-white/10 backdrop-blur-xl border border-amber-500/20 rounded-3xl p-10 shadow-2xl overflow-hidden">
                {/* Back to Home */}
                <Link
                    to="/"
                    className="absolute top-4 left-4 z-20 flex items-center gap-2 text-slate-400 hover:text-amber-400 transition-colors text-sm"
                >
                    <FaArrowLeft /> Volver al inicio
                </Link>

                {/* Shimmer Effect */}
                <div className="absolute inset-0 pointer-events-none">
                    <div className="absolute -top-1/2 -left-1/2 w-[200%] h-[200%] bg-[radial-gradient(circle,transparent_60%,rgba(212,175,55,0.1)_70%)] animate-spin" style={{ animationDuration: '12s' }} />
                </div>

                {/* Logo */}
                <div className="relative z-10 flex justify-center mb-4">
                    <div className="w-24 h-24 bg-gradient-to-br from-amber-400 to-amber-600 rounded-full flex items-center justify-center shadow-[0_0_30px_rgba(212,175,55,0.6)]">
                        <FaHotel className="text-slate-900 text-4xl" />
                    </div>
                </div>

                {/* Title */}
                <h2 className="relative z-10 text-center text-3xl font-bold text-amber-400 mb-2" style={{ fontFamily: "'Playfair Display', serif" }}>
                    Crear Cuenta
                </h2>
                <div className="w-16 h-0.5 bg-white/70 mx-auto mb-2" />
                <p className="relative z-10 text-center text-slate-300 italic mb-6">
                    Únete a nuestra comunidad exclusiva
                </p>

                {/* Success Message */}
                {success && (
                    <div className="relative z-10 bg-emerald-500/20 border border-emerald-500/50 text-emerald-300 px-4 py-3 rounded-xl text-sm mb-4 text-center">
                        ✓ Registro exitoso. Redirigiendo al login...
                    </div>
                )}

                {/* Error Message */}
                {error && (
                    <div className="relative z-10 bg-red-500/20 border border-red-500/50 text-red-300 px-4 py-3 rounded-xl text-sm mb-4 text-center">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="relative z-10 space-y-6">
                    {/* Sección: Datos de Acceso */}
                    <div>
                        <h4 className="flex items-center gap-2 text-amber-400 font-semibold text-lg mb-4 pb-2 border-b border-amber-500/30" style={{ fontFamily: "'Playfair Display', serif" }}>
                            <FaUserLock /> Datos de acceso
                        </h4>

                        <div className="grid md:grid-cols-2 gap-4">
                            <div>
                                <label className="flex items-center gap-2 text-amber-400 font-medium mb-2 text-sm">
                                    <FaUser /> Usuario
                                </label>
                                <div className="relative">
                                    <FaAt className="absolute left-4 top-1/2 -translate-y-1/2 text-amber-400 z-10" />
                                    <input
                                        type="text"
                                        name="username"
                                        value={formData.username}
                                        onChange={handleChange}
                                        className="w-full bg-white/10 border border-amber-500/30 rounded-xl px-12 py-3 text-white placeholder-white/60 focus:outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-400/20 transition-all"
                                        placeholder="Nombre de usuario"
                                        required
                                        minLength={4}
                                        maxLength={20}
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="flex items-center gap-2 text-amber-400 font-medium mb-2 text-sm">
                                    <FaKey /> Contraseña
                                </label>
                                <div className="relative">
                                    <FaLock className="absolute left-4 top-1/2 -translate-y-1/2 text-amber-400 z-10" />
                                    <input
                                        type={showPassword ? 'text' : 'password'}
                                        name="password"
                                        value={formData.password}
                                        onChange={handleChange}
                                        className="w-full bg-white/10 border border-amber-500/30 rounded-xl px-12 py-3 text-white placeholder-white/60 focus:outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-400/20 transition-all pr-12"
                                        placeholder="Mínimo 6 caracteres"
                                        required
                                        minLength={6}
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute right-4 top-1/2 -translate-y-1/2 text-amber-400 hover:text-amber-300 transition-colors z-10"
                                    >
                                        {showPassword ? <FaEyeSlash /> : <FaEye />}
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Sección: Datos Personales */}
                    <div>
                        <h4 className="flex items-center gap-2 text-amber-400 font-semibold text-lg mb-4 pb-2 border-b border-amber-500/30" style={{ fontFamily: "'Playfair Display', serif" }}>
                            <FaIdCard /> Datos personales
                        </h4>

                        <div className="grid md:grid-cols-2 gap-4 mb-4">
                            <div>
                                <label className="flex items-center gap-2 text-amber-400 font-medium mb-2 text-sm">
                                    <FaIdCard /> DNI
                                </label>
                                <div className="relative">
                                    <FaAddressCard className="absolute left-4 top-1/2 -translate-y-1/2 text-amber-400 z-10" />
                                    <input
                                        type="text"
                                        name="dni"
                                        value={formData.dni}
                                        onChange={handleChange}
                                        className="w-full bg-white/10 border border-amber-500/30 rounded-xl px-12 py-3 text-white placeholder-white/60 focus:outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-400/20 transition-all"
                                        placeholder="Número de DNI"
                                        required
                                        minLength={8}
                                        maxLength={12}
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="flex items-center gap-2 text-amber-400 font-medium mb-2 text-sm">
                                    <FaPhone /> Teléfono
                                </label>
                                <div className="relative">
                                    <FaMobileAlt className="absolute left-4 top-1/2 -translate-y-1/2 text-amber-400 z-10" />
                                    <input
                                        type="text"
                                        name="telefono"
                                        value={formData.telefono}
                                        onChange={handleChange}
                                        className="w-full bg-white/10 border border-amber-500/30 rounded-xl px-12 py-3 text-white placeholder-white/60 focus:outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-400/20 transition-all"
                                        placeholder="Número de contacto"
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="grid md:grid-cols-2 gap-4 mb-4">
                            <div>
                                <label className="flex items-center gap-2 text-amber-400 font-medium mb-2 text-sm">
                                    <FaSignature /> Nombre
                                </label>
                                <div className="relative">
                                    <FaUser className="absolute left-4 top-1/2 -translate-y-1/2 text-amber-400 z-10" />
                                    <input
                                        type="text"
                                        name="nombre"
                                        value={formData.nombre}
                                        onChange={handleChange}
                                        className="w-full bg-white/10 border border-amber-500/30 rounded-xl px-12 py-3 text-white placeholder-white/60 focus:outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-400/20 transition-all"
                                        placeholder="Tu nombre"
                                        required
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="flex items-center gap-2 text-amber-400 font-medium mb-2 text-sm">
                                    <FaSignature /> Apellido
                                </label>
                                <div className="relative">
                                    <FaUser className="absolute left-4 top-1/2 -translate-y-1/2 text-amber-400 z-10" />
                                    <input
                                        type="text"
                                        name="apellido"
                                        value={formData.apellido}
                                        onChange={handleChange}
                                        className="w-full bg-white/10 border border-amber-500/30 rounded-xl px-12 py-3 text-white placeholder-white/60 focus:outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-400/20 transition-all"
                                        placeholder="Tu apellido"
                                        required
                                    />
                                </div>
                            </div>
                        </div>

                        <div>
                            <label className="flex items-center gap-2 text-amber-400 font-medium mb-2 text-sm">
                                <FaEnvelope /> Email
                            </label>
                            <div className="relative">
                                <FaAt className="absolute left-4 top-1/2 -translate-y-1/2 text-amber-400 z-10" />
                                <input
                                    type="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    className="w-full bg-white/10 border border-amber-500/30 rounded-xl px-12 py-3 text-white placeholder-white/60 focus:outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-400/20 transition-all"
                                    placeholder="correo@ejemplo.com"
                                    required
                                />
                            </div>
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={loading || success}
                        className="w-full bg-gradient-to-r from-amber-400 to-amber-600 text-slate-900 font-semibold py-4 rounded-xl hover:from-amber-300 hover:to-amber-500 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg disabled:opacity-50 disabled:hover:translate-y-0"
                    >
                        {loading ? 'Registrando...' : 'Registrarme'}
                    </button>
                </form>

                {/* Additional Links */}
                <div className="relative z-10 text-center mt-6">
                    <p className="text-slate-400">
                        ¿Ya tienes una cuenta?{' '}
                        <Link to="/login" className="text-slate-300 hover:text-amber-400 transition-colors underline">
                            Inicia sesión aquí
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
}
