import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { doc, getDoc, collection, query, where, orderBy, getDocs } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { handleFirestoreError, OperationType } from '../lib/firestoreErrorHandler';
import { 
  ChevronLeft, 
  User, 
  ShieldAlert, 
  FileText, 
  ExternalLink,
  Calendar,
  Lock
} from 'lucide-react';
import { motion } from 'motion/react';

interface PatientProfile {
  name: string;
  age: number;
  gender: string;
  bloodGroup: string;
  sharingEnabled: boolean;
}

interface Record {
  id: string;
  fileURL: string;
  fileName: string;
  type: 'prescription' | 'report';
  createdAt: any;
}

export default function DoctorPatientView() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [patient, setPatient] = useState<PatientProfile | null>(null);
  const [records, setRecords] = useState<Record[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function fetchData() {
      if (!id) return;
      setLoading(true);
      setError('');

      try {
        if (id.startsWith('demo_')) {
          // Simulated demo patient
          setPatient({
            name: "Demo Patient Account",
            age: 28,
            gender: 'Female',
            bloodGroup: 'B+',
            sharingEnabled: true
          });
          setRecords([
            {
              id: 'mock1',
              fileURL: 'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?w=800&auto=format&fit=crop',
              fileName: 'Annual_Checkup.pdf',
              type: 'report',
              createdAt: { toDate: () => new Date() }
            },
            {
              id: 'mock2',
              fileURL: 'https://images.unsplash.com/photo-1584036561566-baf8f5f1b144?w=800&auto=format&fit=crop',
              fileName: 'Standard_Prescription.pdf',
              type: 'prescription',
              createdAt: { toDate: () => new Date(Date.now() - 86400000 * 2) }
            }
          ]);
          setLoading(false);
          return;
        }

        // Fetch real patient profile
        const patientDoc = await getDoc(doc(db, 'users', id));
        
        if (!patientDoc.exists()) {
          setError('Patient profile not found.');
          setLoading(false);
          return;
        }

        const patientData = patientDoc.data() as PatientProfile;
        setPatient(patientData);

        if (patientData.sharingEnabled) {
          // Fetch records if shared
          const q = query(
            collection(db, 'records'),
            where('patientId', '==', id),
            orderBy('createdAt', 'desc')
          );
          try {
            const recordsSnap = await getDocs(q);
            const recordsData = recordsSnap.docs.map(doc => ({
              id: doc.id,
              ...doc.data()
            })) as Record[];
            setRecords(recordsData);
          } catch (rErr) {
            handleFirestoreError(rErr, OperationType.GET, 'records');
          }
        }
      } catch (err: any) {
        console.error(err);
        if (err.message?.includes('{')) {
          throw err; // Re-throw the structured error
        }
        setError('Error accessing patient records. Please verify the ID.');
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-slate-500 font-bold animate-pulse uppercase tracking-widest text-xs">Decrypting Records...</p>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto p-6 space-y-6">
      <div className="flex items-center gap-4">
        <button onClick={() => navigate(-1)} className="p-2 bg-white rounded-xl border border-slate-100">
          <ChevronLeft size={20} />
        </button>
        <h1 className="text-xl font-bold">Patient Records</h1>
      </div>

      {error ? (
        <div className="medical-card text-center py-12 border-red-100 bg-red-50/30">
          <ShieldAlert size={48} className="text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-slate-900 mb-2">Access Error</h2>
          <p className="text-slate-500 max-w-xs mx-auto">{error}</p>
          <button onClick={() => navigate('/doctor/dashboard')} className="btn-secondary mt-6">
            Return to Dashboard
          </button>
        </div>
      ) : patient && !patient.sharingEnabled ? (
        <div className="medical-card text-center py-12 border-orange-100 bg-orange-50/30">
          <Lock size={48} className="text-orange-500 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-slate-900 mb-2">Access Restricted</h2>
          <p className="text-slate-500 max-w-xs mx-auto">This patient has disabled clinical sharing. You do not have permission to view their history.</p>
          <button onClick={() => navigate('/doctor/dashboard')} className="btn-secondary mt-6">
            Return to Dashboard
          </button>
        </div>
      ) : (
        <>
          {/* Patient Info */}
          <div className="medical-card">
            <div className="flex items-start justify-between mb-6">
              <div className="flex items-center gap-4">
                <div className="bg-blue-50 p-4 rounded-2xl text-brand-primary">
                  <User size={32} />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-slate-900">{patient?.name}</h2>
                  <p className="text-slate-500 text-sm">Clinical Identity Verified</p>
                </div>
              </div>
              <div className="bg-green-50 text-green-600 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
                Shared
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4 border-t border-slate-50 pt-6">
              <div className="text-center">
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Age</p>
                <p className="font-semibold text-slate-900">{patient?.age}</p>
              </div>
              <div className="text-center border-x border-slate-50">
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Blood</p>
                <p className="font-semibold text-red-500">{patient?.bloodGroup}</p>
              </div>
              <div className="text-center">
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Gender</p>
                <p className="font-semibold text-slate-900 capitalize">{patient?.gender}</p>
              </div>
            </div>
          </div>

          {/* Timeline */}
          <div className="space-y-4">
            <h3 className="font-bold text-slate-900 ml-1">Medical Transcript</h3>
            {records.length === 0 ? (
              <div className="medical-card text-center py-12 text-slate-400 italic">
                No records available for this patient.
              </div>
            ) : (
              records.map(record => (
                <div key={record.id} className="medical-card p-4 flex items-center justify-between group hover:border-brand-primary transition-colors">
                  <div className="flex items-center gap-4">
                    <div className={`p-3 rounded-2xl ${record.type === 'prescription' ? 'bg-blue-50 text-brand-primary' : 'bg-purple-50 text-purple-600'}`}>
                      <FileText size={24} />
                    </div>
                    <div>
                      <p className="font-bold text-slate-900 capitalize">{record.type}</p>
                      <div className="flex items-center gap-2 text-xs text-slate-500 font-medium">
                        <Calendar size={12} />
                        <span>{record.createdAt?.toDate ? record.createdAt.toDate().toLocaleDateString() : 'Recent'}</span>
                      </div>
                    </div>
                  </div>
                  <a 
                    href={record.fileURL} 
                    target="_blank" 
                    rel="noreferrer"
                    className="bg-slate-50 p-3 rounded-xl text-slate-400 group-hover:text-brand-primary group-hover:bg-blue-50 transition-all"
                  >
                    <ExternalLink size={20} />
                  </a>
                </div>
              ))
            )}
          </div>
        </>
      )}
    </div>
  );
}
