import { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { motion } from 'framer-motion';
import { Mail, Lock, User, Chrome, ArrowRight, Loader } from 'lucide-react';
import { useToast } from '../ui/Toast';
import './AuthPage.css';

export default function AuthPage() {
    const [isLogin, setIsLogin] = useState(true);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [fullName, setFullName] = useState('');
    const [loading, setLoading] = useState(false);

    const { signInWithEmail, signUpWithEmail, signInWithGoogle, enterGuestMode } = useAuth();
    const { addToast } = useToast();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            if (isLogin) {
                await signInWithEmail(email, password);
                addToast('Welcome back!', 'success');
            } else {
                await signUpWithEmail(email, password, fullName);
                addToast('Account created! Please check your email.', 'success');
            }
        } catch (error) {
            addToast(error.message, 'error');
        } finally {
            setLoading(false);
        }
    };

    const handleGoogleLogin = async () => {
        try {
            await signInWithGoogle();
        } catch (error) {
            addToast(error.message, 'error');
        }
    };

    return (
        <div className="auth-container">
            <div className="auth-card-wrapper">
                <motion.div
                    className="auth-card"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4 }}
                >
                    <div className="auth-header">
                        <h2 className="auth-title">
                            {isLogin ? 'Welcome Back' : 'Create Account'}
                        </h2>
                        <p className="auth-subtitle">
                            {isLogin
                                ? 'Sign in to sync your tasks across devices'
                                : 'Join Taskflow to start your productivity journey'}
                        </p>
                    </div>

                    <form onSubmit={handleSubmit} className="auth-form">
                        {!isLogin && (
                            <div className="input-group">
                                <label className="input-label">Full Name</label>
                                <div className="input-wrapper">
                                    <User size={18} className="input-icon" />
                                    <input
                                        type="text"
                                        className="input auth-input"
                                        placeholder="John Doe"
                                        value={fullName}
                                        onChange={(e) => setFullName(e.target.value)}
                                        required
                                    />
                                </div>
                            </div>
                        )}

                        <div className="input-group">
                            <label className="input-label">Email</label>
                            <div className="input-wrapper">
                                <Mail size={18} className="input-icon" />
                                <input
                                    type="email"
                                    className="input auth-input"
                                    placeholder="you@example.com"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                />
                            </div>
                        </div>

                        <div className="input-group">
                            <label className="input-label">Password</label>
                            <div className="input-wrapper">
                                <Lock size={18} className="input-icon" />
                                <input
                                    type="password"
                                    className="input auth-input"
                                    placeholder="••••••••"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                    minLength={6}
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            className="btn btn-primary btn-block auth-btn"
                            disabled={loading}
                        >
                            {loading ? <Loader className="spin" size={20} /> : (
                                <>
                                    {isLogin ? 'Sign In' : 'Sign Up'}
                                    <ArrowRight size={18} />
                                </>
                            )}
                        </button>
                    </form>

                    <div className="auth-divider">
                        <span>Or continue with</span>
                    </div>

                    <button
                        type="button"
                        className="btn btn-secondary btn-block google-btn"
                        onClick={handleGoogleLogin}
                    >
                        <Chrome size={18} />
                        Google
                    </button>

                    <p className="auth-footer">
                        {isLogin ? "Don't have an account? " : "Already have an account? "}
                        <button
                            className="btn-link"
                            onClick={() => setIsLogin(!isLogin)}
                        >
                            {isLogin ? 'Sign Up' : 'Sign In'}
                        </button>
                    </p>

                    <div style={{ marginTop: '24px', textAlign: 'center' }}>
                        <button
                            type="button"
                            className="btn-link"
                            style={{ color: 'var(--text-secondary)', fontSize: '12px' }}
                            onClick={enterGuestMode}
                        >
                            Continue as Guest
                        </button>
                    </div>
                </motion.div>
            </div>
        </div>
    );
}
