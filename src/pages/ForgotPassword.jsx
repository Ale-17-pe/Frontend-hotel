import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authApi } from '../services/api';
import { FaCrown, FaStar, FaHotel, FaEnvelope, FaKey, FaLock, FaArrowLeft, FaEye, FaEyeSlash, FaCheckCircle, FaAt } from 'react-icons/fa';

export default function ForgotPassword() {
    const navigate = useNavigate();
    const [step, setStep] = useState(1); // 1: email, 2: code + new password
    const [email, setEmail] = useState('');
    const [codigo, setCodigo] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState(false);
    const [mensaje, setMensaje] = useState('');

    const handleRequestCode = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const response = await authApi.forgotPassword(email);
            setMensaje(response.data.message);
            setStep(2);
        } catch (err) {
            setError(err.response?.data?.message || 'Error al enviar código');
        } finally {
            setLoading(false);
        }
    };

    const handleResetPassword = async (e) => {
        e.preventDefault();
        setError('');

        if (newPassword !== confirmPassword) {
            setError('Las contraseñas no coinciden');
            return;
        }

        setLoading(true);

        try {
            await authApi.resetPassword(email, codigo, newPassword);
            setSuccess(true);
            setTimeout(() => navigate('/login'), 3000);
        } catch (err) {
            setError(err.response?.data?.message || 'Error al restablecer contraseña');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div
            className="min-h-screen flex items-center justify-center p-4"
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

            {/* Card */}
            <div className="relative w-full max-w-md bg-white/10 backdrop-blur-xl border border-amber-500/20 rounded-3xl p-10 shadow-2xl overflow-hidden">
                {/* Back to Login */}
                <Link
                    to="/login"
                    className="absolute top-4 left-4 z-20 flex items-center gap-2 text-slate-400 hover:text-amber-400 transition-colors text-sm"
                >
                    <FaArrowLeft /> Volver al login
                </Link>

                {/* Shimmer Effect */}
                <div className="absolute inset-0 pointer-events-none">
                    <div className="absolute -top-1/2 -left-1/2 w-[200%] h-[200%] bg-[radial-gradient(circle,transparent_60%,rgba(212,175,55,0.1)_70%)] animate-spin" style={{ animationDuration: '12s' }} />
                </div>

                {/* Logo */}
                <div className="relative z-10 flex justify-center mb-4">
                    <div className="w-20 h-20 bg-gradient-to-br from-amber-400 to-amber-600 rounded-full flex items-center justify-center shadow-[0_0_30px_rgba(212,175,55,0.6)]">
                        <FaKey className="text-slate-900 text-3xl" />
                    </div>
                </div>

                {/* Title */}
                <h2 className="relative z-10 text-center text-2xl font-bold text-amber-400 mb-2" style={{ fontFamily: "'Playfair Display', serif" }}>
                    Recuperar Contraseña
                </h2>
                <div className="w-16 h-0.5 bg-white/70 mx-auto mb-2" />
                <p className="relative z-10 text-center text-slate-300 text-sm mb-6">
                    {step === 1
                        ? 'Ingresa tu email para recibir un código de recuperación'
                        : mensaje}
                </p>

                {/* Success Message */}
                {success && (
                    <div className="relative z-10 bg-emerald-500/20 border border-emerald-500/50 text-emerald-300 px-4 py-4 rounded-xl text-sm mb-4 text-center">
                        <FaCheckCircle className="inline mr-2" />
                        ¡Contraseña actualizada! Redirigiendo al login...
                    </div>
                )}

                {/* Error Message */}
                {error && (
                    <div className="relative z-10 bg-red-500/20 border border-red-500/50 text-red-300 px-4 py-3 rounded-xl text-sm mb-4 text-center">
                        {error}
                    </div>
                )}

                {!success && step === 1 && (
                    <form onSubmit={handleRequestCode} className="relative z-10 space-y-5">
                        <div>
                            <label className="flex items-center gap-2 text-amber-400 font-medium mb-2">
                                <FaEnvelope /> Email
                            </label>
                            <div className="relative">
                                <FaAt className="absolute left-4 top-1/2 -translate-y-1/2 text-amber-400 text-lg z-10" />
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="w-full bg-white/10 border border-amber-500/30 rounded-xl px-12 py-4 text-white placeholder-white/60 focus:outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-400/20 transition-all"
                                    placeholder="correo@ejemplo.com"
                                    required
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-gradient-to-r from-amber-400 to-amber-600 text-slate-900 font-semibold py-4 rounded-xl hover:from-amber-300 hover:to-amber-500 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg disabled:opacity-50"
                        >
                            {loading ? 'Enviando...' : 'Enviar Código'}
                        </button>
                    </form>
                )}

                {!success && step === 2 && (
                    <form onSubmit={handleResetPassword} className="relative z-10 space-y-5">
                        <div>
                            <label className="text-amber-400 font-medium mb-2 text-sm">Código de verificación</label>
                            <input
                                type="text"
                                value={codigo}
                                onChange={(e) => setCodigo(e.target.value)}
                                className="w-full bg-white/10 border border-amber-500/30 rounded-xl px-4 py-4 text-white text-center text-2xl tracking-[0.5em] placeholder-white/40 focus:outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-400/20"
                                placeholder="000000"
                                maxLength={6}
                                required
                            />
                        </div>

                        <div>
                            <label className="flex items-center gap-2 text-amber-400 font-medium mb-2 text-sm">
                                <FaLock /> Nueva Contraseña
                            </label>
                            <div className="relative">
                                <FaKey className="absolute left-4 top-1/2 -translate-y-1/2 text-amber-400 z-10" />
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    value={newPassword}
                                    onChange={(e) => setNewPassword(e.target.value)}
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

                        <div>
                            <label className="flex items-center gap-2 text-amber-400 font-medium mb-2 text-sm">
                                <FaLock /> Confirmar Contraseña
                            </label>
                            <div className="relative">
                                <FaKey className="absolute left-4 top-1/2 -translate-y-1/2 text-amber-400 z-10" />
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                    className="w-full bg-white/10 border border-amber-500/30 rounded-xl px-12 py-3 text-white placeholder-white/60 focus:outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-400/20 transition-all"
                                    placeholder="Repite la contraseña"
                                    required
                                    minLength={6}
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-gradient-to-r from-amber-400 to-amber-600 text-slate-900 font-semibold py-4 rounded-xl hover:from-amber-300 hover:to-amber-500 transition-all duration-300 disabled:opacity-50"
                        >
                            {loading ? 'Actualizando...' : 'Restablecer Contraseña'}
                        </button>

                        <button
                            type="button"
                            onClick={() => { setStep(1); setError(''); }}
                            className="w-full bg-transparent border border-white/30 text-white py-3 rounded-xl hover:bg-white/10 transition-all text-sm"
                        >
                            Usar otro email
                        </button>
                    </form>
                )}

                {/* Additional Links */}
                <div className="relative z-10 text-center mt-6">
                    <p className="text-slate-400 text-sm">
                        ¿Recordaste tu contraseña?{' '}
                        <Link to="/login" className="text-slate-300 hover:text-amber-400 transition-colors underline">
                            Iniciar sesión
                        </Link>
                    </p>
                </div>

                {/* Copyright */}
                <p className="relative z-10 text-center text-slate-500 text-xs mt-6">
                    © 2025 Hotel El Silencio.
                </p>
            </div>
        </div>
    );
}
