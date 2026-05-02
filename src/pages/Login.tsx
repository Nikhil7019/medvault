import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup
} from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { auth, db } from '../lib/firebase';
import { useAuth } from '../contexts/AuthContext';
import { User, Stethoscope, Mail, Lock, UserPlus, Chrome, ShieldAlert, Zap } from 'lucide-react';
import { motion } from 'motion/react';

export default function Login() {
  const { setDemoMode } = useAuth();
  const [isLogin, setIsLogin] = useState(true);
  const [role, setRole] = useState<'patient' | 'doctor'>('patient');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [showConfigHint, setShowConfigHint] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleGoogleLogin = async () => {
    setError('');
    setLoading(true);
    const provider = new GoogleAuthProvider();
    try {
      const result = await signInWithPopup(auth, provider);
      const user = result.user;
      const userDoc = await getDoc(doc(db, 'users', user.uid));
      
      if (!userDoc.exists()) {
        await setDoc(doc(db, 'users', user.uid), {
          uid: user.uid,
          email: user.email,
          role: 'patient',
          name: user.displayName || 'Google User',
          sharingEnabled: true,
          createdAt: new Date().toISOString(),
          onboardingComplete: false
        });
      }
    } catch (err: any) {
      if (err.code === 'auth/operation-not-allowed') {
        setError('Google login is not enabled in Firebase.');
        setShowConfigHint(true);
      } else {
        setError(err.message);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setShowConfigHint(false);
    setLoading(true);

    try {
      if (isLogin) {
        await signInWithEmailAndPassword(auth, email, password);
      } else {
        try {
          const { user } = await createUserWithEmailAndPassword(auth, email, password);
          await setDoc(doc(db, 'users', user.uid), {
            uid: user.uid,
            email,
            role,
            name,
            sharingEnabled: role === 'patient' ? true : false,
            createdAt: new Date().toISOString(),
            onboardingComplete: false
          });
        } catch (err: any) {
          if (err.code === 'auth/operation-not-allowed') {
            // FALLBACK: If Firebase auth is disabled, create a local session for the demo
            console.warn("Firebase Auth disabled, using Local Demo Fallback.");
            setDemoMode(role);
            return;
          }
          throw err;
        }
      }
    } catch (err: any) {
      if (err.code === 'auth/operation-not-allowed') {
        setError('Firebase Auth is not enabled in your console.');
        setShowConfigHint(true);
      } else {
        setError(err.message);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background-soft flex items-center justify-center p-6">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-md"
      >
        <div className="text-center mb-8">
          <h1 className="text-4xl font-black text-slate-900 tracking-tight mb-2 italic">MedVault</h1>
          <p className="text-slate-500 font-medium tracking-tight">Your secure medical record vault.</p>
        </div>

        <div className="medical-card">
          {showConfigHint && (
            <div className="mb-6 p-4 bg-amber-50 border border-amber-200 rounded-2xl flex flex-col gap-3">
              <div className="flex items-start gap-2 text-amber-800">
                <ShieldAlert size={20} className="shrink-0 mt-0.5" />
                <div className="text-sm">
                  <p className="font-bold">Missing Firebase Config</p>
                  <p className="text-xs opacity-80 mt-1">You need to enable 'Email/Password' and 'Google' providers in your Firebase Authentication console.</p>
                </div>
              </div>
              <div className="flex gap-2">
                <a 
                  href="https://console.firebase.google.com/project/_/authentication/providers" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="flex-1 text-center py-2 bg-amber-100 hover:bg-amber-200 text-amber-900 text-[10px] font-black uppercase tracking-widest rounded-xl transition-colors"
                >
                  Open Console
                </a>
                <button 
                  onClick={() => setDemoMode(role)}
                  className="flex-1 flex items-center justify-center gap-1.5 py-2 bg-slate-900 hover:bg-slate-800 text-white text-[10px] font-black uppercase tracking-widest rounded-xl transition-colors"
                >
                  <Zap size={12} className="text-amber-400" />
                  Instant Demo Mode
                </button>
              </div>
            </div>
          )}

          <div className="flex bg-slate-100 p-1 rounded-2xl mb-8">
            <button
              onClick={() => setIsLogin(true)}
              className={`flex-1 py-2 px-4 rounded-xl text-sm font-bold transition-all ${
                isLogin ? 'bg-white shadow-sm text-brand-primary' : 'text-slate-500'
              }`}
            >
              Sign In
            </button>
            <button
              onClick={() => setIsLogin(false)}
              className={`flex-1 py-2 px-4 rounded-xl text-sm font-bold transition-all ${
                !isLogin ? 'bg-white shadow-sm text-brand-primary' : 'text-slate-500'
              }`}
            >
              Sign Up
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {!isLogin && (
              <div className="space-y-4 mb-6">
                <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 block text-center">Identity Role</label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setRole('patient')}
                    className={`flex flex-col items-center gap-2 p-4 rounded-2xl border-2 transition-all ${
                      role === 'patient' 
                        ? 'border-brand-primary bg-blue-50 text-brand-primary' 
                        : 'border-slate-100 text-slate-400 bg-slate-50'
                    }`}
                  >
                    <User size={24} />
                    <span className="text-[10px] font-black uppercase tracking-widest">Patient</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setRole('doctor')}
                    className={`flex flex-col items-center gap-2 p-4 rounded-2xl border-2 transition-all ${
                      role === 'doctor' 
                        ? 'border-brand-primary bg-blue-50 text-brand-primary' 
                        : 'border-slate-100 text-slate-400 bg-slate-50'
                    }`}
                  >
                    <Stethoscope size={24} />
                    <span className="text-[10px] font-black uppercase tracking-widest">Doctor</span>
                  </button>
                </div>

                <div className="relative">
                  <UserPlus className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                  <input
                    type="text"
                    required
                    placeholder="Full Clinical Name"
                    className="input-field pl-12"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>
              </div>
            )}

            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input
                type="email"
                required
                placeholder="Email Address"
                className="input-field pl-12"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input
                type="password"
                required
                placeholder="Password"
                className="input-field pl-12"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            {error && (
              <p className="text-red-500 text-xs font-bold text-center bg-red-50 p-4 rounded-2xl border border-red-100">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full shadow-lg shadow-blue-100"
            >
              {loading ? 'Decrypting...' : isLogin ? 'Open Vault' : 'Initialize Vault'}
            </button>
          </form>

          <div className="relative my-8">
            <div className="absolute inset-0 flex items-center text-slate-200">
              <div className="w-full border-t border-slate-100"></div>
            </div>
            <div className="relative flex justify-center text-[10px] uppercase font-black tracking-[0.3em] text-slate-400">
              <span className="bg-white px-4">Social Access</span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleGoogleLogin}
            disabled={loading}
            className="btn-secondary w-full flex items-center justify-center gap-3 border-2 border-slate-100 py-4 shadow-sm"
          >
            <Chrome size={20} className="text-slate-400" />
            <span className="font-bold">Sync with Google</span>
          </button>
        </div>
      </motion.div>
    </div>
  );
}

