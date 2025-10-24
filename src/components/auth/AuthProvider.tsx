// This file is deprecated and will be removed in a future update.
// Please use the new Firebase provider and hooks from /src/firebase.

"use client";

import React, { createContext, useState, useEffect, ReactNode } from 'react';
import { User } from 'firebase/auth';
import { doc, onSnapshot } from 'firebase/firestore';
import { useFirebase } from '@/firebase';

export interface UserProfile {
    name: string;
    email: string;
    hotelName: string;
    hotelEmail: string;
}

interface AuthContextType {
  user: User | null;
  userProfile: UserProfile | null;
  loading: boolean;
  logout: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const { auth, firestore, user: firebaseUser, isUserLoading } = useFirebase();
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [isProfileLoading, setProfileLoading] = useState(true);

  useEffect(() => {
    if (firebaseUser && firestore) {
      setProfileLoading(true);
      const userDocRef = doc(firestore, 'users', firebaseUser.uid);
      const unsubscribeSnapshot = onSnapshot(userDocRef, (doc) => {
        if (doc.exists()) {
          setUserProfile(doc.data() as UserProfile);
        } else {
          setUserProfile(null);
        }
        setProfileLoading(false);
      }, () => {
        setProfileLoading(false);
      });
      return () => unsubscribeSnapshot();
    } else {
        setUserProfile(null);
        setProfileLoading(false);
    }
  }, [firebaseUser, firestore]);
  
  const logout = async () => {
    if (auth) {
      await auth.signOut();
    }
  }
  
  const loading = isUserLoading || isProfileLoading;

  const value = { user: firebaseUser, userProfile, loading, logout };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
