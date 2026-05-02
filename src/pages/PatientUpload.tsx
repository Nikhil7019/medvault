import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db, storage } from '../lib/firebase';
import { useAuth } from '../contexts/AuthContext';
import { handleFirestoreError, OperationType } from '../lib/firestoreErrorHandler';
import { 
  Upload, 
  FileText, 
  FileCheck, 
  ChevronLeft,
  X,
  AlertCircle
} from 'lucide-react';
import { motion } from 'motion/react';

export default function PatientUpload() {
  const { profile } = useAuth();
  const navigate = useNavigate();
  const [file, setFile] = useState<File | null>(null);
  const [type, setType] = useState<'prescription' | 'report'>('prescription');
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState('');

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selected = e.target.files[0];
      if (selected.size > 5 * 1024 * 1024) {
        setError('File too large. Max 5MB allowed.');
        return;
      }
      setFile(selected);
      setError('');
    }
  };

  const handleUpload = async () => {
    if (!file || !profile) return;
    setLoading(true);
    setError('');

    if (profile.uid.startsWith('demo_')) {
      // Simulate upload for demo
      let p = 0;
      const interval = setInterval(() => {
        p += 10;
        setProgress(p);
        if (p >= 100) {
          clearInterval(interval);
          setTimeout(() => navigate('/patient/timeline'), 500);
        }
      }, 200);
      return;
    }

    try {
      const storageRef = ref(storage, `records/${profile.uid}/${Date.now()}_${file.name}`);
      const uploadTask = uploadBytesResumable(storageRef, file);

      uploadTask.on(
        'state_changed',
        (snapshot) => {
          const p = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
          setProgress(p);
        },
        (err) => {
          setError(err.message);
          setLoading(false);
        },
        async () => {
          const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
          try {
            await addDoc(collection(db, 'records'), {
              patientId: profile.uid,
              fileURL: downloadURL,
              fileName: file.name,
              type,
              createdAt: serverTimestamp(),
            });
            navigate('/patient/timeline');
          } catch (err) {
            handleFirestoreError(err, OperationType.WRITE, 'records');
          }
        }
      );
    } catch (err: any) {
      setError(err.message);
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-6 space-y-6">
      <div className="flex items-center gap-4">
        <button onClick={() => navigate(-1)} className="p-2 bg-white rounded-xl border border-slate-100">
          <ChevronLeft size={20} />
        </button>
        <h1 className="text-xl font-bold">Upload Record</h1>
      </div>

      <div className="medical-card space-y-8">
        {/* File Dropzone */}
        {!file ? (
          <label className="border-2 border-dashed border-slate-200 rounded-3xl p-12 flex flex-col items-center justify-center gap-4 cursor-pointer hover:border-brand-primary hover:bg-blue-50/30 transition-all group">
            <input type="file" className="hidden" onChange={handleFileChange} accept="image/*,application/pdf" />
            <div className="bg-slate-50 p-4 rounded-2xl text-slate-400 group-hover:text-brand-primary group-hover:bg-white transition-all">
              <Upload size={32} />
            </div>
            <div className="text-center">
              <p className="font-bold text-slate-700">Tap to select a file</p>
              <p className="text-xs text-slate-500 mt-1">PDF or image, max 5MB</p>
            </div>
          </label>
        ) : (
          <div className="bg-slate-50 rounded-2xl p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-white p-3 rounded-xl text-brand-primary shadow-sm">
                <FileText size={20} />
              </div>
              <div className="truncate max-w-[200px]">
                <p className="text-sm font-bold text-slate-900 truncate">{file.name}</p>
                <p className="text-xs text-slate-500">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
              </div>
            </div>
            <button 
              onClick={() => setFile(null)}
              className="p-2 text-slate-400 hover:text-red-500 transition-colors"
            >
              <X size={20} />
            </button>
          </div>
        )}

        {/* Record Type */}
        <div className="space-y-3">
          <label className="text-sm font-bold text-slate-700">Record Type</label>
          <div className="grid grid-cols-2 gap-4">
            <button
              onClick={() => setType('prescription')}
              className={`flex items-center justify-center gap-2 py-4 rounded-2xl border-2 transition-all font-bold ${
                type === 'prescription' 
                  ? 'border-brand-primary bg-blue-50 text-brand-primary' 
                  : 'border-slate-100 text-slate-500'
              }`}
            >
              Prescription
            </button>
            <button
              onClick={() => setType('report')}
              className={`flex items-center justify-center gap-2 py-4 rounded-2xl border-2 transition-all font-bold ${
                type === 'report' 
                  ? 'border-brand-primary bg-blue-50 text-brand-primary' 
                  : 'border-slate-100 text-slate-500'
              }`}
            >
              Medical Report
            </button>
          </div>
        </div>

        {error && (
          <div className="flex items-center gap-2 text-red-500 text-sm bg-red-50 p-4 rounded-2xl">
            <AlertCircle size={18} />
            {error}
          </div>
        )}

        {loading && (
          <div className="space-y-2">
            <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
                className="h-full bg-brand-primary"
              />
            </div>
            <p className="text-center text-xs text-slate-500 font-bold uppercase tracking-widest">
              Uploading... {Math.round(progress)}%
            </p>
          </div>
        )}

        <button
          onClick={handleUpload}
          disabled={!file || loading}
          className="btn-primary w-full flex items-center justify-center gap-2"
        >
          {loading ? 'Processing...' : (
            <>
              <FileCheck size={20} />
              Submit Health Record
            </>
          )}
        </button>
      </div>
    </div>
  );
}
