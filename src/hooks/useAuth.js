// src/hooks/useAuth.js
import { useState, useEffect, useContext, createContext } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from '../services/firebase';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      try {
        setError(null);
        
        if (firebaseUser) {
          // Get additional user data from Firestore
          const userDocRef = doc(db, 'users', firebaseUser.uid);
          const userDocSnap = await getDoc(userDocRef);
          
          if (userDocSnap.exists()) {
            const firestoreUserData = userDocSnap.data();
            setUser(firebaseUser);
            setUserData({
              id: firebaseUser.uid,
              email: firebaseUser.email,
              displayName: firebaseUser.displayName,
              ...firestoreUserData
            });
          } else {
            // If no Firestore document exists, create basic user data
            setUser(firebaseUser);
            setUserData({
              id: firebaseUser.uid,
              email: firebaseUser.email,
              displayName: firebaseUser.displayName,
              role: 'customer'
            });
          }
        } else {
          setUser(null);
          setUserData(null);
        }
      } catch (err) {
        setError(err.message);
        console.error('Auth state change error:', err);
      } finally {
        setLoading(false);
      }
    });

    return unsubscribe;
  }, []);

  const refreshUserData = async () => {
    if (user) {
      try {
        const userDocRef = doc(db, 'users', user.uid);
        const userDocSnap = await getDoc(userDocRef);
        
        if (userDocSnap.exists()) {
          const firestoreUserData = userDocSnap.data();
          setUserData({
            id: user.uid,
            email: user.email,
            displayName: user.displayName,
            ...firestoreUserData
          });
        }
      } catch (err) {
        setError(err.message);
        console.error('Error refreshing user data:', err);
      }
    }
  };

  const value = {
    user,
    userData,
    loading,
    error,
    refreshUserData,
    isAuthenticated: !!user,
    isAdmin: userData?.role === 'admin',
    isCustomer: userData?.role === 'customer'
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};