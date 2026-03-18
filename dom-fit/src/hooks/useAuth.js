import { useState, useEffect } from 'react'
import { auth, db, isFirebaseConfigured } from '../lib/firebase'
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  GoogleAuthProvider,
  signInWithPopup,
  setPersistence,
  browserLocalPersistence,
} from 'firebase/auth'
import { doc, getDoc } from 'firebase/firestore'

export function useAuth() {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [isAdmin, setIsAdmin] = useState(false)

  useEffect(() => {
    if (!isFirebaseConfigured) {
      setLoading(false)
      return
    }

    const initAuth = async () => {
      await setPersistence(auth, browserLocalPersistence)
      const unsubscribe = onAuthStateChanged(auth, async (user) => {
        setUser(user)
        if (user) {
          try {
            const userDoc = await getDoc(doc(db, 'users', user.uid))
            setIsAdmin(userDoc.exists() && userDoc.data().role === 'admin')
          } catch {
            setIsAdmin(false)
          }
        } else {
          setIsAdmin(false)
        }
        setLoading(false)
      })
      return unsubscribe
    }

    initAuth()
  }, [])

  const login = async (email, password) => {
    if (!isFirebaseConfigured) {
      throw new Error('Firebase não configurado')
    }
    return signInWithEmailAndPassword(auth, email, password)
  }

  const register = async (email, password) => {
    if (!isFirebaseConfigured) {
      throw new Error('Firebase não configurado')
    }
    return createUserWithEmailAndPassword(auth, email, password)
  }

  const loginWithGoogle = async () => {
    if (!isFirebaseConfigured) {
      throw new Error('Firebase não configurado')
    }
    const provider = new GoogleAuthProvider()
    return signInWithPopup(auth, provider)
  }

  const logout = async () => {
    if (!isFirebaseConfigured) {
      throw new Error('Firebase não configurado')
    }
    return signOut(auth)
  }

  return {
    user,
    loading,
    isAdmin,
    login,
    register,
    loginWithGoogle,
    logout,
  }
}