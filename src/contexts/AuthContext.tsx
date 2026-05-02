import React, { createContext, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from '../lib/firebase';
import { handleFirestoreError, OperationType } from '../lib/firestoreErrorHandler';

interface UserProfile {
  uid: string;
  email: string;
  role: 'patient' | 'doctor';
  name: string;
  age?: number;
  gender?: string;
  bloodGroup?: string;
  address?: string;
  degree?: string;
  sharingEnabled?: boolean;
  onboardingComplete?: boolean;
}

interface AuthContextType {
  user: FirebaseUser | null;
  profile: UserProfile | null;
  loading: boolean;
  refreshProfile: () => Promise<void>;
  setDemoMode: (role: 'patient' | 'doctor') => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  const setDemoMode = (role: 'patient' | 'doctor') => {
    const mockUid = `demo_${role}_${Math.random().toString(36).substring(7)}`;
    const mockProfile: UserProfile = {
      uid: mockUid,
      email: `${role}@example.com`,
      name: `Demo ${role.charAt(0).toUpperCase() + role.slice(1)}`,
      role: role,
      onboardingComplete: true,
      age: 30,
      gender: 'Other',
      bloodGroup: 'O+',
      sharingEnabled: true
    };
    
    localStorage.setItem('medvault_demo_user', JSON.stringify({ user: { uid: mockUid, email: mockProfile.email }, profile: mockProfile }));
    setUser({ uid: mockUid, email: mockProfile.email } as FirebaseUser);
    setProfile(mockProfile);
  };

  const logout = async () => {
    await auth.signOut();
    localStorage.removeItem('medvault_demo_user');
    setUser(null);
    setProfile(null);
  };

  const fetchProfile = async (uid: string) => {
    const path = `users/${uid}`;
    try {
      const docRef = doc(db, 'users', uid);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        setProfile({ uid, ...docSnap.data() } as UserProfile);
      } else {
        // Only set null if not already in a demo mode (which doesn't have a firestore doc)
        if (!uid.startsWith('demo_')) {
          setProfile(null);
        }
      }
    } catch (error) {
      if (!uid.startsWith('demo_')) {
        handleFirestoreError(error, OperationType.GET, path);
      }
    }
  };

  useEffect(() => {
    const checkLocalAuth = () => {
      const saved = localStorage.getItem('medvault_demo_user');
      if (saved) {
        const { user: u, profile: p } = JSON.parse(saved);
        setUser(u);
        setProfile(p);
        setLoading(false);
        return true;
      }
      return false;
    };

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        setUser(firebaseUser);
        await fetchProfile(firebaseUser.uid);
        setLoading(false);
      } else {
        if (!checkLocalAuth()) {
          setUser(null);
          setProfile(null);
          setLoading(false);
        }
      }
    });

    return () => unsubscribe();
  }, []);

  const refreshProfile = async () => {
    if (user && !user.uid.startsWith('demo_')) {
      await fetchProfile(user.uid);
    }
  };

  return (
    <AuthContext.Provider value={{ user, profile, loading, refreshProfile, setDemoMode, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
