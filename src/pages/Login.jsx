import { useState, useEffect, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
    FaCrown,
    FaStar,
    FaHotel,
    FaUser,
    FaKey,
    FaShieldAlt,
    FaConciergeBell,
    FaWifi,
    FaLock,
    FaIdCard,
    FaEye,
    FaEyeSlash,
    FaArrowLeft,
    FaFingerprint,
    FaMobileAlt,
    FaQrcode,
    FaBell,
    FaCheckCircle,
    FaClock,
    FaMapMarkerAlt,
    FaPhoneAlt,
    FaEnvelope,
    FaGlobe
} from 'react-icons/fa';
import { WiDaySunny, WiNightClear } from 'react-icons/wi';

export default function LoginPremium() {
    const navigate = useNavigate();
    const { login, verify2FA, pending2FA, user } = useAuth();

    // Función para redirigir según el rol
    const redirectByRole = (userData) => {
        if (userData?.rol === 'ADMINISTRADOR') {
            navigate('/admin');
        } else if (userData?.rol === 'RECEPCIONISTA') {
            navigate('/recepcion');
        } else {
            navigate('/dashboard');
        }
    };
    const [formData, setFormData] = useState({ username: '', password: '' });
    const [codigo2FA, setCodigo2FA] = useState(['', '', '', '', '', '']);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [showWelcomeAnimation, setShowWelcomeAnimation] = useState(true);
    const [activeInput, setActiveInput] = useState(null);
    const [loginMethod, setLoginMethod] = useState('password');
    const [timeOfDay, setTimeOfDay] = useState('day');
    const canvasRef = useRef(null);
    const inputsRef = useRef([]);

    // Configuración del hotel
    const hotelInfo = {
        nombre: "Hotel El Silencio & Spa",
        estrellas: 5,
        slogan: "Donde el lujo encuentra su esencia",
        ubicacion: "Av. Principal 123, Lima",
        telefono: "+51 1 234 5678",
        email: "reservas@elsilencio.com",
        sitioWeb: "www.hotelsilencio.com"
    };

    // Efecto de partículas en fondo
    useEffect(() => {
        if (!canvasRef.current) return;

        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        canvas.width = canvas.offsetWidth;
        canvas.height = canvas.offsetHeight;

        const particles = [];
        const particleCount = 80;

        for (let i = 0; i < particleCount; i++) {
            particles.push({
                x: Math.random() * canvas.width,
                y: Math.random() * canvas.height,
                size: Math.random() * 3 + 1,
                speedX: Math.random() * 0.5 - 0.25,
                speedY: Math.random() * 0.5 - 0.25,
                color: `rgba(212, 175, 55, ${Math.random() * 0.4 + 0.1})`,
                orbitRadius: Math.random() * 100 + 50,
                orbitSpeed: Math.random() * 0.02 + 0.01,
                angle: Math.random() * Math.PI * 2
            });
        }

        const animate = () => {
            ctx.clearRect(0, 0, canvas.width, canvas.height);

            particles.forEach(p => {
                p.angle += p.orbitSpeed;
                const centerX = canvas.width / 2;
                const centerY = canvas.height / 2;

                p.x = centerX + Math.cos(p.angle) * p.orbitRadius;
                p.y = centerY + Math.sin(p.angle) * p.orbitRadius;

                const gradient = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size * 3);
                gradient.addColorStop(0, p.color);
                gradient.addColorStop(1, 'rgba(212, 175, 55, 0)');

                ctx.beginPath();
                ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
                ctx.fillStyle = gradient;
                ctx.fill();

                for (let i = 0; i < 5; i++) {
                    const trailX = p.x - Math.cos(p.angle) * i * 2;
                    const trailY = p.y - Math.sin(p.angle) * i * 2;
                    const alpha = 0.2 - i * 0.04;

                    ctx.beginPath();
                    ctx.arc(trailX, trailY, p.size * (1 - i * 0.2), 0, Math.PI * 2);
                    ctx.fillStyle = `rgba(212, 175, 55, ${alpha})`;
                    ctx.fill();
                }
            });

            requestAnimationFrame(animate);
        };

        animate();

        const hour = new Date().getHours();
        setTimeOfDay(hour >= 6 && hour < 18 ? 'day' : 'night');

        const timer = setTimeout(() => {
            setShowWelcomeAnimation(false);
        }, 3000);

        return () => {
            clearTimeout(timer);
        };
    }, []);

    const handle2FAInput = (index, value) => {
        if (value.length > 1) {
            value = value.charAt(0);
        }

        const newCode = [...codigo2FA];
        newCode[index] = value;
        setCodigo2FA(newCode);

        if (value && index < 5) {
            inputsRef.current[index + 1]?.focus();
        }

        if (newCode.every(digit => digit !== '') && index === 5) {
            handleVerify2FA();
        }
    };

    const handleKeyDown = (index, e) => {
        if (e.key === 'Backspace' && !codigo2FA[index] && index > 0) {
            inputsRef.current[index - 1]?.focus();
        }
    };

    const handleLogin = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        const loginButton = document.querySelector('#login-button');
        if (loginButton) {
            loginButton.classList.add('loading');
        }

        try {
            const result = await login(formData.username, formData.password);
            if (!result.requires2FA) {
                await new Promise(resolve => setTimeout(resolve, 800));
                // Obtener el usuario actualizado del localStorage
                const savedUser = JSON.parse(localStorage.getItem('user'));
                redirectByRole(savedUser);
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Credenciales incorrectas. Por favor, intente nuevamente.');
            const loginCard = document.querySelector('#login-card');
            if (loginCard) {
                loginCard.classList.add('shake');
                setTimeout(() => loginCard.classList.remove('shake'), 500);
            }
        } finally {
            setLoading(false);
            if (loginButton) {
                loginButton.classList.remove('loading');
            }
        }
    };

    const handleVerify2FA = async () => {
        const code = codigo2FA.join('');
        if (code.length !== 6) return;

        setError('');
        setLoading(true);

        try {
            await verify2FA(code);
            await new Promise(resolve => setTimeout(resolve, 800));
            // Obtener el usuario actualizado del localStorage
            const savedUser = JSON.parse(localStorage.getItem('user'));
            redirectByRole(savedUser);
        } catch (err) {
            setError(err.response?.data?.message || 'Código inválido. Intente nuevamente.');
            setCodigo2FA(['', '', '', '', '', '']);
            inputsRef.current[0]?.focus();
        } finally {
            setLoading(false);
        }
    };

    const handleFingerprintLogin = () => {
        setLoginMethod('fingerprint');
        setTimeout(() => {
            alert('Autenticación biométrica simulada. En producción se usaría WebAuthn API.');
        }, 1000);
    };

    const handleQRLogin = () => {
        setLoginMethod('qr');
        setTimeout(() => {
            alert('Escaneo QR simulado. En producción se usaría la cámara del dispositivo.');
        }, 1000);
    };

    return (
        <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden">
            <canvas
                ref={canvasRef}
                className="absolute inset-0 w-full h-full pointer-events-none"
            />

            <div className={`absolute inset-0 transition-all duration-1000 ${timeOfDay === 'day'
                ? 'bg-gradient-to-br from-blue-900 via-purple-900 to-slate-900'
                : 'bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-950'
                }`}>
                {timeOfDay === 'night' && (
                    <div className="absolute inset-0">
                        {Array.from({ length: 50 }).map((_, i) => (
                            <div
                                key={i}
                                className="absolute w-[1px] h-[1px] bg-white rounded-full animate-twinkle"
                                style={{
                                    left: `${Math.random() * 100}%`,
                                    top: `${Math.random() * 100}%`,
                                    animationDelay: `${Math.random() * 5}s`,
                                    animationDuration: `${Math.random() * 3 + 2}s`
                                }}
                            />
                        ))}
                    </div>
                )}

                <div className="absolute top-10 left-10 text-amber-500/10 text-[300px]">
                    <FaCrown />
                </div>
                <div className="absolute bottom-10 right-10 text-amber-500/10 text-[250px]">
                    <FaHotel />
                </div>
                <div className="absolute top-1/4 right-1/4 text-amber-500/5 text-[200px] rotate-45">
                    <FaStar />
                </div>
                <div className="absolute bottom-1/4 left-1/4 text-amber-500/5 text-[180px] -rotate-12">
                    <FaShieldAlt />
                </div>
            </div>

            {showWelcomeAnimation && (
                <div className="absolute inset-0 z-50 flex items-center justify-center bg-gradient-to-br from-slate-950/95 to-slate-900/95 backdrop-blur-xl">
                    <div className="text-center animate-fadeIn">
                        <div className="relative mb-8">
                            <div className="absolute inset-0 bg-amber-500/20 blur-3xl rounded-full"></div>
                            <FaHotel className="relative text-9xl text-amber-400 animate-bounce" />
                        </div>
                        <h1 className="text-5xl font-bold bg-gradient-to-r from-amber-400 to-yellow-400 bg-clip-text text-transparent mb-4">
                            {hotelInfo.nombre}
                        </h1>
                        <p className="text-xl text-slate-300 animate-pulse">
                            Cargando experiencia premium...
                        </p>
                    </div>
                </div>
            )}

            <div
                id="login-card"
                className="relative w-full max-w-4xl bg-gradient-to-br from-slate-900/80 to-slate-800/60 backdrop-blur-2xl border border-amber-500/20 rounded-3xl shadow-2xl overflow-hidden transition-all duration-300"
            >
                <div className="absolute inset-0 pointer-events-none">
                    <div className="absolute -inset-1 bg-gradient-to-r from-amber-500/20 via-transparent to-amber-500/20 rounded-3xl blur-xl animate-pulse-slow" />
                </div>

                <div className="relative z-10 flex flex-col lg:flex-row min-h-[600px]">
                    <div className="lg:w-2/5 bg-gradient-to-br from-amber-900/20 to-slate-900/50 p-10 flex flex-col justify-between relative overflow-hidden">
                        <div className="absolute -top-20 -right-20 w-40 h-40 bg-amber-500/10 rounded-full blur-2xl" />
                        <div className="absolute -bottom-20 -left-20 w-40 h-40 bg-amber-500/10 rounded-full blur-2xl" />

                        <div>
                            <Link
                                to="/"
                                className="inline-flex items-center gap-3 text-slate-400 hover:text-amber-400 transition-colors mb-8 group"
                            >
                                <FaArrowLeft className="group-hover:-translate-x-1 transition-transform" />
                                <span>Volver al inicio</span>
                            </Link>

                            <div className="flex items-center gap-4 mb-8">
                                <div className="relative">
                                    <div className="absolute inset-0 bg-gradient-to-br from-amber-400 to-amber-600 rounded-full blur-lg"></div>
                                    <div className="relative w-20 h-20 bg-gradient-to-br from-amber-400 to-amber-600 rounded-full flex items-center justify-center shadow-[0_0_40px_rgba(212,175,55,0.6)]">
                                        <FaHotel className="text-slate-900 text-3xl" />
                                    </div>
                                </div>
                                <div>
                                    <h1 className="text-3xl font-bold text-white mb-1" style={{ fontFamily: "'Playfair Display', serif" }}>
                                        {hotelInfo.nombre}
                                    </h1>
                                    <div className="flex items-center gap-1">
                                        {[...Array(hotelInfo.estrellas)].map((_, i) => (
                                            <FaStar key={i} className="text-amber-400 text-sm" />
                                        ))}
                                    </div>
                                </div>
                            </div>

                            <p className="text-slate-300 text-lg italic mb-2">
                                {hotelInfo.slogan}
                            </p>
                            <div className="h-1 w-24 bg-gradient-to-r from-amber-400 to-transparent mb-6" />
                        </div>

                        <div className="space-y-4">
                            <div className="flex items-center gap-3 text-slate-400">
                                <FaMapMarkerAlt className="text-amber-400" />
                                <span>{hotelInfo.ubicacion}</span>
                            </div>
                            <div className="flex items-center gap-3 text-slate-400">
                                <FaPhoneAlt className="text-amber-400" />
                                <span>{hotelInfo.telefono}</span>
                            </div>
                            <div className="flex items-center gap-3 text-slate-400">
                                <FaEnvelope className="text-amber-400" />
                                <span>{hotelInfo.email}</span>
                            </div>
                            <div className="flex items-center gap-3 text-slate-400">
                                <FaGlobe className="text-amber-400" />
                                <span>{hotelInfo.sitioWeb}</span>
                            </div>
                        </div>

                        <div className="mt-8 p-4 bg-slate-800/50 rounded-2xl backdrop-blur-sm">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    {timeOfDay === 'day' ? (
                                        <>
                                            <WiDaySunny className="text-3xl text-amber-400" />
                                            <div>
                                                <p className="text-white text-sm">Buenos días</p>
                                                <p className="text-slate-400 text-xs">Recepción 24/7 disponible</p>
                                            </div>
                                        </>
                                    ) : (
                                        <>
                                            <WiNightClear className="text-3xl text-amber-400" />
                                            <div>
                                                <p className="text-white text-sm">Buenas noches</p>
                                                <p className="text-slate-400 text-xs">Descanso asegurado</p>
                                            </div>
                                        </>
                                    )}
                                </div>
                                <FaClock className="text-slate-400" />
                            </div>
                        </div>
                    </div>

                    <div className="lg:w-3/5 p-10 flex flex-col justify-center">
                        <div className="mb-10">
                            <h2 className="text-3xl font-bold text-white mb-2">
                                {!pending2FA ? 'Acceso al Sistema' : 'Verificación de Seguridad'}
                            </h2>
                            <p className="text-slate-400">
                                {!pending2FA
                                    ? 'Ingrese sus credenciales para acceder al panel de control'
                                    : 'Por su seguridad, verifique su identidad con el código 2FA'}
                            </p>
                        </div>

                        {error && (
                            <div className="mb-6 p-4 bg-gradient-to-r from-red-900/40 to-red-800/30 border border-red-500/50 rounded-2xl backdrop-blur-sm animate-shake">
                                <div className="flex items-center gap-3">
                                    <FaShieldAlt className="text-red-400" />
                                    <div>
                                        <p className="text-red-300 font-medium">Verificación requerida</p>
                                        <p className="text-red-400/80 text-sm">{error}</p>
                                    </div>
                                </div>
                            </div>
                        )}

                        {!pending2FA ? (
                            <form onSubmit={handleLogin} className="space-y-6">
                                <div>
                                    <label className="block text-slate-400 text-sm font-medium mb-3 flex items-center gap-2">
                                        <FaUser className="text-amber-400" />
                                        Usuario
                                    </label>
                                    <div className={`relative transition-all duration-300 ${activeInput === 'username' ? 'scale-[1.02]' : ''}`}>
                                        <FaIdCard className="absolute left-4 top-1/2 -translate-y-1/2 text-amber-400 text-lg z-10" />
                                        <input
                                            type="text"
                                            value={formData.username}
                                            onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                                            onFocus={() => setActiveInput('username')}
                                            onBlur={() => setActiveInput(null)}
                                            className="w-full bg-slate-800/50 border border-slate-700/50 rounded-2xl px-12 py-4 text-white placeholder-slate-500 focus:outline-none focus:border-amber-500/50 focus:ring-2 focus:ring-amber-500/20 focus:bg-slate-800/70 transition-all duration-300"
                                            placeholder="ej: admin@hotelsilencio.com"
                                            required
                                        />
                                        {formData.username && (
                                            <FaCheckCircle className="absolute right-4 top-1/2 -translate-y-1/2 text-emerald-400" />
                                        )}
                                    </div>
                                </div>

                                <div>
                                    <div className="flex items-center justify-between mb-3">
                                        <label className="text-slate-400 text-sm font-medium flex items-center gap-2">
                                            <FaLock className="text-amber-400" />
                                            Contraseña
                                        </label>
                                        <Link
                                            to="/recuperar-password"
                                            className="text-amber-400/70 hover:text-amber-400 text-sm transition-colors flex items-center gap-1"
                                        >
                                            <FaKey className="text-xs" />
                                            ¿Olvidó su contraseña?
                                        </Link>
                                    </div>
                                    <div className={`relative transition-all duration-300 ${activeInput === 'password' ? 'scale-[1.02]' : ''}`}>
                                        <FaKey className="absolute left-4 top-1/2 -translate-y-1/2 text-amber-400 text-lg z-10" />
                                        <input
                                            type={showPassword ? 'text' : 'password'}
                                            value={formData.password}
                                            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                            onFocus={() => setActiveInput('password')}
                                            onBlur={() => setActiveInput(null)}
                                            className="w-full bg-slate-800/50 border border-slate-700/50 rounded-2xl px-12 py-4 text-white placeholder-slate-500 focus:outline-none focus:border-amber-500/50 focus:ring-2 focus:ring-amber-500/20 focus:bg-slate-800/70 transition-all duration-300 pr-12"
                                            placeholder="Ingrese su contraseña segura"
                                            required
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowPassword(!showPassword)}
                                            className="absolute right-4 top-1/2 -translate-y-1/2 text-amber-400 hover:text-amber-300 transition-colors z-10"
                                        >
                                            {showPassword ? <FaEyeSlash className="text-lg" /> : <FaEye className="text-lg" />}
                                        </button>
                                    </div>
                                </div>
                                <button
                                    id="login-button"
                                    type="submit"
                                    disabled={loading}
                                    className="w-full relative overflow-hidden bg-gradient-to-r from-amber-500 to-amber-600 text-slate-900 font-bold py-5 rounded-2xl hover:from-amber-400 hover:to-amber-500 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed group"
                                >
                                    <span className="relative z-10 flex items-center justify-center gap-2">
                                        {loading ? (
                                            <>
                                                <div className="w-5 h-5 border-2 border-slate-900 border-t-transparent rounded-full animate-spin"></div>
                                                Verificando identidad...
                                            </>
                                        ) : (
                                            <>
                                                Ingresar
                                            </>
                                        )}
                                    </span>
                                    <div className="absolute inset-0 bg-gradient-to-r from-amber-400 to-amber-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                                </button>
                            </form>
                        ) : (
                            <form onSubmit={(e) => { e.preventDefault(); handleVerify2FA(); }} className="space-y-8">
                                <div className="text-center mb-6">
                                    <div className="relative inline-block mb-6">
                                        <div className="absolute inset-0 bg-amber-500/20 blur-2xl rounded-full"></div>
                                        <div className="relative w-24 h-24 bg-gradient-to-br from-amber-500/20 to-amber-600/10 border border-amber-500/30 rounded-full flex items-center justify-center">
                                            <FaShieldAlt className="text-4xl text-amber-400" />
                                        </div>
                                    </div>
                                    <h3 className="text-2xl font-bold text-white mb-2">Verificación de Seguridad 2FA</h3>
                                    <p className="text-slate-400 mb-1">{pending2FA.mensaje}</p>
                                    <p className="text-amber-400/70 text-sm">
                                        Por favor, ingrese el código de 6 dígitos enviado a su dispositivo
                                    </p>
                                </div>

                                <div className="flex justify-center gap-2">
                                    {codigo2FA.map((digit, index) => (
                                        <div key={index} className="relative">
                                            <input
                                                ref={el => inputsRef.current[index] = el}
                                                type="text"
                                                maxLength={1}
                                                value={digit}
                                                onChange={(e) => handle2FAInput(index, e.target.value)}
                                                onKeyDown={(e) => handleKeyDown(index, e)}
                                                onFocus={() => setActiveInput(`2fa-${index}`)}
                                                onBlur={() => setActiveInput(null)}
                                                className={`w-16 h-16 bg-slate-800/50 border-2 rounded-2xl text-center text-3xl font-bold text-white transition-all duration-300 focus:outline-none focus:scale-105 ${digit ? 'border-amber-500 bg-slate-800/70' : 'border-slate-700/50'
                                                    } ${activeInput === `2fa-${index}` ? 'ring-2 ring-amber-500/30' : ''}`}
                                                required
                                            />
                                            <div className="absolute -bottom-6 left-1/2 transform -translate-x-1/2 text-slate-500 text-sm">
                                                {index + 1}
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                <div className="space-y-4">
                                    <button
                                        type="submit"
                                        disabled={loading || codigo2FA.some(d => !d)}
                                        className="w-full bg-gradient-to-r from-emerald-500 to-emerald-600 text-white font-bold py-5 rounded-2xl hover:from-emerald-400 hover:to-emerald-500 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                                    >
                                        {loading ? (
                                            <>
                                                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                                Verificando código...
                                            </>
                                        ) : (
                                            <>
                                                <FaCheckCircle />
                                                Verificar y Continuar
                                            </>
                                        )}
                                    </button>

                                    <div className="flex gap-3">
                                        <button
                                            type="button"
                                            onClick={() => setCodigo2FA(['', '', '', '', '', ''])}
                                            className="flex-1 py-3 bg-slate-800/50 border border-slate-700/50 text-slate-400 rounded-xl hover:bg-slate-800/70 hover:text-white transition-all duration-300"
                                        >
                                            Limpiar
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => window.location.reload()}
                                            className="flex-1 py-3 bg-slate-800/50 border border-slate-700/50 text-slate-400 rounded-xl hover:bg-slate-800/70 hover:text-white transition-all duration-300"
                                        >
                                            Cancelar
                                        </button>
                                    </div>
                                </div>
                            </form>
                        )}

                        <div className="mt-10 pt-6 border-t border-slate-800/50">
                            <div className="text-center text-slate-500 text-sm">
                                <p className="mb-2">
                                    ¿No tienes cuenta?{' '}
                                    <Link to="/registro" className="text-amber-400 hover:text-amber-300 transition-colors font-medium">
                                        Crear cuenta
                                    </Link>
                                </p>
                                <p className="text-xs">
                                    Para asistencia inmediata, contacte a{' '}
                                    <a href="mailto:hotel@hotelsilencio.com" className="text-amber-400/80 hover:text-amber-400 transition-colors">
                                        hotelsilencio@gmail.com
                                    </a>
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="border-t border-slate-800/50 p-6 bg-gradient-to-r from-slate-900/50 to-slate-800/50">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <Feature
                            icon={<FaShieldAlt />}
                            title="Seguridad Total"
                            description="Relajate, tu información esta segura con nosotros"
                        />
                        <Feature
                            icon={<FaConciergeBell />}
                            title="Comodidad Total"
                            description="Disfrute de un acceso seguro y cómodo"
                        />
                        <Feature
                            icon={<FaWifi />}
                            title="Acceso 24/7"
                            description="Disponible desde cualquier dispositivo con conexión"
                        />
                        <Feature
                            icon={<FaBell />}
                            title="Atención al cliente"
                            description="Disfrute de un servicio al cliente excepcional"
                        />
                    </div>
                </div>
            </div>


        </div>
    );
}

function Feature({ icon, title, description }) {
    return (
        <div className="flex items-start gap-3 p-3 hover:bg-slate-800/30 rounded-xl transition-all duration-300 group">
            <div className="p-3 bg-gradient-to-br from-amber-500/10 to-amber-600/5 rounded-xl group-hover:scale-110 transition-transform">
                <div className="text-amber-400 text-xl">{icon}</div>
            </div>
            <div>
                <p className="text-white font-medium text-sm mb-1">{title}</p>
                <p className="text-slate-500 text-xs">{description}</p>
            </div>
        </div>
    );
}

const styles = `
@keyframes twinkle {
    0%, 100% { opacity: 0.2; }
    50% { opacity: 1; }
}
@keyframes fadeIn {
    from { opacity: 0; transform: translateY(20px); }
    to { opacity: 1; transform: translateY(0); }
}
@keyframes pulse-slow {
    0%, 100% { opacity: 0.3; }
    50% { opacity: 0.6; }
}
@keyframes shake {
    0%, 100% { transform: translateX(0); }
    10%, 30%, 50%, 70%, 90% { transform: translateX(-5px); }
    20%, 40%, 60%, 80% { transform: translateX(5px); }
}
.animate-twinkle {
    animation: twinkle 3s ease-in-out infinite;
}
.animate-fadeIn {
    animation: fadeIn 1s ease-out;
}
.animate-pulse-slow {
    animation: pulse-slow 3s ease-in-out infinite;
}
.animate-shake {
    animation: shake 0.5s ease-in-out;
}
.loading::after {
    content: '';
    position: absolute;
    top: 0;
    left: -100%;
    width: 100%;
    height: 100%;
    background: linear-gradient(90deg, transparent, rgba(255,255,255,0.2), transparent);
    animation: loading 1.5s infinite;
}
@keyframes loading {
    100% { left: 100%; }
}
`;

if (typeof document !== 'undefined') {
    const styleSheet = document.createElement("style");
    styleSheet.innerText = styles;
    document.head.appendChild(styleSheet);
}
