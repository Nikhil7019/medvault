import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { collection, query, where, orderBy, onSnapshot } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useAuth } from '../contexts/AuthContext';
import { handleFirestoreError, OperationType } from '../lib/firestoreErrorHandler';
import { 
  ChevronLeft, 
  FileText, 
  ExternalLink, 
  Calendar,
  Filter
} from 'lucide-react';

interface Record {
  id: string;
  fileURL: string;
  fileName: string;
  type: 'prescription' | 'report';
  createdAt: any;
}

export default function PatientTimeline() {
  const { profile } = useAuth();
  const navigate = useNavigate();
  const [records, setRecords] = useState<Record[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!profile) return;

    if (profile.uid.startsWith('demo_')) {
      // Mock data for demo
      setRecords([
        {
          id: 'mock1',
          fileURL: 'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?w=800&auto=format&fit=crop',
          fileName: 'Blood_Report_May_2024.pdf',
          type: 'report',
          createdAt: { toDate: () => new Date() }
        },
        {
          id: 'mock2',
          fileURL: 'https://images.unsplash.com/photo-1576091160550-217359f4812c?w=800&auto=format&fit=crop',
          fileName: 'Chest_XRay_Result.jpg',
          type: 'report',
          createdAt: { toDate: () => new Date(Date.now() - 86400000 * 5) }
        },
        {
          id: 'mock3',
          fileURL: 'https://images.unsplash.com/photo-1584036561566-baf8f5f1b144?w=800&auto=format&fit=crop',
          fileName: 'Amoxicillin_Prescription.pdf',
          type: 'prescription',
          createdAt: { toDate: () => new Date(Date.now() - 86400000 * 10) }
        }
      ]);
      setLoading(false);
      return;
    }

    const q = query(
      collection(db, 'records'),
      where('patientId', '==', profile.uid),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Record[];
      setRecords(data);
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, 'records');
    });

    return () => unsubscribe();
  }, [profile]);

  return (
    <div className="max-w-2xl mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate(-1)} className="p-2 bg-white rounded-xl border border-slate-100">
            <ChevronLeft size={20} />
          </button>
          <h1 className="text-xl font-bold">Medical Timeline</h1>
        </div>
      </div>

      <div className="space-y-4">
        {loading ? (
          <div className="text-center py-12">
            <p className="text-slate-500 animate-pulse font-medium">Loading records...</p>
          </div>
        ) : records.length === 0 ? (
          <div className="medical-card text-center py-12">
            <div className="bg-slate-50 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4 text-slate-300">
              <FileText size={32} />
            </div>
            <h3 className="font-bold text-slate-900">No records yet</h3>
            <p className="text-sm text-slate-500 mt-1">Start by uploading your first medical document.</p>
          </div>
        ) : (
          records.map((record) => (
            <div key={record.id} className="medical-card p-4 flex items-center justify-between group hover:border-brand-primary transition-colors">
              <div className="flex items-center gap-4">
                <div className={`p-3 rounded-2xl ${record.type === 'prescription' ? 'bg-blue-50 text-brand-primary' : 'bg-purple-50 text-purple-600'}`}>
                  <FileText size={24} />
                </div>
                <div>
                  <p className="font-bold text-slate-900 capitalize">{record.type}</p>
                  <div className="flex items-center gap-2 text-xs text-slate-500 font-medium">
                    <Calendar size={12} />
                    <span>
                      {record.createdAt?.toDate ? record.createdAt.toDate().toLocaleDateString('en-US', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric'
                      }) : 'Recent'}
                    </span>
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
    </div>
  );
}
