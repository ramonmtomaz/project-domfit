import { createContext, useContext, useState, useEffect } from 'react'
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
import { doc, getDoc, setDoc } from 'firebase/firestore'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [isAdmin, setIsAdmin] = useState(false)

  useEffect(() => {
    if (!isFirebaseConfigured) {
      setLoading(false)
      return
    }

    let unsubscribe
    const initAuth = async () => {
      await setPersistence(auth, browserLocalPersistence)
      unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
        setUser(firebaseUser)
        if (firebaseUser) {
          try {
            const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid))
            if (userDoc.exists()) {
              setIsAdmin(userDoc.data().role === 'admin')
            } else {
              // Create user doc if it doesn't exist
              await setDoc(doc(db, 'users', firebaseUser.uid), {
                email: firebaseUser.email,
                role: 'user',
                createdAt: new Date(),
              })
              setIsAdmin(false)
            }
          } catch {
            setIsAdmin(false)
          }
        } else {
          setIsAdmin(false)
        }
        setLoading(false)
      })
    }

    initAuth()
    return () => unsubscribe && unsubscribe()
  }, [])

  const login = async (email, password) => {
    if (!isFirebaseConfigured) throw new Error('Firebase não configurado')
    return signInWithEmailAndPassword(auth, email, password)
  }

  const register = async (email, password, userData = {}) => {
    if (!isFirebaseConfigured) throw new Error('Firebase não configurado')
    const cred = await createUserWithEmailAndPassword(auth, email, password)
    // Create user doc on register
    await setDoc(doc(db, 'users', cred.user.uid), {
      email: cred.user.email,
      role: 'user',
      createdAt: new Date(),
      ...userData,
    })
    return cred
  }

  const loginWithGoogle = async () => {
    if (!isFirebaseConfigured) throw new Error('Firebase não configurado')
    const provider = new GoogleAuthProvider()
    const cred = await signInWithPopup(auth, provider)
    // Create user doc if doesn't exist
    const userDoc = await getDoc(doc(db, 'users', cred.user.uid))
    if (!userDoc.exists()) {
      await setDoc(doc(db, 'users', cred.user.uid), {
        email: cred.user.email,
        name: cred.user.displayName || '',
        role: 'user',
        createdAt: new Date(),
      })
    }
    return cred
  }

  const logout = async () => {
    if (!isFirebaseConfigured) throw new Error('Firebase não configurado')
    return signOut(auth)
  }

  return (
    <AuthContext.Provider value={{ user, loading, isAdmin, login, register, loginWithGoogle, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
