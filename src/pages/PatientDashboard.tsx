import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import { 
  FileUp, 
  History, 
  QrCode, 
  Shield, 
  ShieldOff, 
  User, 
  Droplet,
  MapPin,
  Calendar
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { handleFirestoreError, OperationType } from '../lib/firestoreErrorHandler';
import { motion } from 'motion/react';

export default function PatientDashboard() {
  const { profile, refreshProfile } = useAuth();
  const [showQR, setShowQR] = useState(false);
  const [updating, setUpdating] = useState(false);

  const toggleSharing = async () => {
    if (!profile || updating) return;
    setUpdating(true);
    const path = `users/${profile.uid}`;
    try {
      await updateDoc(doc(db, 'users', profile.uid), {
        sharingEnabled: !profile.sharingEnabled
      });
      await refreshProfile();
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-6 space-y-6">
      {/* Profile Header */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="medical-card text-center"
      >
        <div className="w-20 h-20 bg-blue-50 text-brand-primary rounded-full flex items-center justify-center mx-auto mb-4 border-2 border-white shadow-sm">
          <User size={40} />
        </div>
        <h1 className="text-2xl font-bold text-slate-900">{profile?.name}</h1>
        <p className="text-slate-500 text-sm mb-6">Patient ID: {profile?.uid.slice(0, 8)}...</p>
        
        <div className="grid grid-cols-3 gap-4 border-t border-slate-50 pt-6">
          <div className="text-center">
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Age</p>
            <p className="font-semibold text-slate-900">{profile?.age}</p>
          </div>
          <div className="text-center border-x border-slate-50">
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Blood</p>
            <p className="font-semibold text-red-500">{profile?.bloodGroup}</p>
          </div>
          <div className="text-center">
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Gender</p>
            <p className="font-semibold text-slate-900 capitalize">{profile?.gender}</p>
          </div>
        </div>
      </motion.div>

      {/* Sharing Toggle */}
      <div className="medical-card flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className={`p-2 rounded-xl ${profile?.sharingEnabled ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'}`}>
            {profile?.sharingEnabled ? <Shield size={20} /> : <ShieldOff size={20} />}
          </div>
          <div>
            <p className="font-bold text-slate-900">Sharing Mode</p>
            <p className="text-xs text-slate-500">{profile?.sharingEnabled ? 'Doctors can view records' : 'All access restricted'}</p>
          </div>
        </div>
        <button 
          onClick={toggleSharing}
          disabled={updating}
          className={`w-14 h-8 rounded-full p-1 transition-colors relative ${profile?.sharingEnabled ? 'bg-brand-primary' : 'bg-slate-200'}`}
        >
          <div className={`w-6 h-6 bg-white rounded-full transition-transform shadow-sm transform ${profile?.sharingEnabled ? 'translate-x-6' : 'translate-x-0'}`} />
        </button>
      </div>

      {/* Main Actions */}
      <div className="grid grid-cols-2 gap-4">
        <Link 
          to="/patient/upload"
          className="medical-card flex flex-col items-center justify-center gap-3 hover:border-brand-primary transition-colors group"
        >
          <div className="bg-blue-50 p-4 rounded-2xl text-brand-primary group-hover:scale-110 transition-transform">
            <FileUp size={24} />
          </div>
          <span className="font-bold text-slate-700">Upload Record</span>
        </Link>
        <Link 
          to="/patient/timeline"
          className="medical-card flex flex-col items-center justify-center gap-3 hover:border-brand-primary transition-colors group"
        >
          <div className="bg-purple-50 p-4 rounded-2xl text-purple-600 group-hover:scale-110 transition-transform">
            <History size={24} />
          </div>
          <span className="font-bold text-slate-700">View Timeline</span>
        </Link>
      </div>

      {/* QR Code Action */}
      <button 
        onClick={() => setShowQR(!showQR)}
        className="w-full medical-card flex items-center justify-center gap-3 bg-slate-900 border-none text-white hover:bg-slate-800 transition-colors py-8"
      >
        <QrCode size={24} />
        <span className="font-bold">Show Access QR</span>
      </button>

      {/* QR Modal */}
      {showQR && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[100] flex items-center justify-center p-6">
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="medical-card w-full max-w-sm text-center"
          >
            <h3 className="text-xl font-bold mb-2">Patient QR Code</h3>
            <p className="text-slate-500 text-sm mb-8">Let your doctor scan this to see your medical records.</p>
            
            <div className="bg-white p-4 rounded-3xl inline-block border-8 border-slate-50 mb-8">
              <QRCodeSVG 
                value={`${window.location.origin}/doctor/patient/${profile?.uid}`} 
                size={200}
                level="H"
              />
            </div>

            <button 
              onClick={() => setShowQR(false)}
              className="btn-secondary w-full"
            >
              Close
            </button>
          </motion.div>
        </div>
      )}
    </div>
  );
}
