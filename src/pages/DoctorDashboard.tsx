import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, UserSearch, ClipboardList, LogOut } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { motion } from 'motion/react';

export default function DoctorDashboard() {
  const { profile } = useAuth();
  const [patientId, setPatientId] = useState('');
  const navigate = useNavigate();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (patientId.trim()) {
      navigate(`/doctor/patient/${patientId.trim()}`);
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-6 space-y-8">
      {/* Welcome Header */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="medical-card bg-slate-900 border-none text-white relative overflow-hidden"
      >
        <div className="relative z-10">
          <p className="text-blue-400 font-bold uppercase tracking-widest text-xs mb-2">Doctor Panel</p>
          <h1 className="text-3xl font-bold mb-1">Welcome, Dr. {profile?.name?.split(' ')[0]}</h1>
          <p className="text-slate-400 text-sm">{profile?.degree}</p>
        </div>
        <div className="absolute -right-4 -bottom-4 opacity-10">
          <UserSearch size={160} />
        </div>
      </motion.div>

      {/* Patient Search */}
      <div className="medical-card">
        <h2 className="text-lg font-bold mb-4 flex items-center gap-2 text-slate-900">
          <Search size={20} className="text-brand-primary" />
          Access Patient Records
        </h2>
        <p className="text-slate-500 text-sm mb-6">Enter the patient's unique ID or scan their clinical QR code to view their medical history.</p>
        
        <form onSubmit={handleSearch} className="space-y-4">
          <div className="relative">
            <input
              type="text"
              placeholder="e.g. 5xX8jK9..."
              className="input-field pr-24"
              value={patientId}
              onChange={(e) => setPatientId(e.target.value)}
              required
            />
            <button 
              type="submit"
              className="absolute right-2 top-1/2 -translate-y-1/2 bg-slate-900 text-white px-4 py-2 rounded-xl text-sm font-bold hover:bg-slate-800 transition-colors"
            >
              Verify
            </button>
          </div>
        </form>
      </div>

      {/* Quick Stats/Info */}
      <div className="grid grid-cols-2 gap-4">
        <div className="medical-card p-4 bg-blue-50 border-blue-100">
          <p className="text-xs font-bold text-blue-600 uppercase mb-1">Active Consults</p>
          <p className="text-3xl font-black text-slate-900">12</p>
        </div>
        <div className="medical-card p-4 bg-slate-50 border-slate-100">
          <p className="text-xs font-bold text-slate-500 uppercase mb-1">Clinic Records</p>
          <p className="text-3xl font-black text-slate-900">248</p>
        </div>
      </div>
    </div>
  );
}
