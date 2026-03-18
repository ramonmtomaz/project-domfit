import { useState, useEffect } from 'react'
import { db, isFirebaseConfigured } from '../lib/firebase'
import {
  collection,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  orderBy,
  query,
} from 'firebase/firestore'

export function useCollections() {
  const [collections, setCollections] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchCollections = async () => {
    if (!isFirebaseConfigured) {
      setError('Firebase não configurado')
      setLoading(false)
      return
    }

    try {
      setLoading(true)
      const q = query(collection(db, 'collections'), orderBy('name', 'asc'))
      const snapshot = await getDocs(q)
      setCollections(snapshot.docs.map(d => ({ id: d.id, ...d.data() })))
      setError(null)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const addCollection = async ({ name, active = true, isLaunch = false, bannerImageUrl = '' }) => {
    if (!isFirebaseConfigured) throw new Error('Firebase não configurado')
    const trimmed = name.trim()
    if (!trimmed) throw new Error('Nome inválido')
    const docRef = await addDoc(collection(db, 'collections'), {
      name: trimmed,
      active,
      isLaunch,
      bannerImageUrl,
      createdAt: new Date(),
    })
    await fetchCollections()
    return docRef.id
  }

  const updateCollection = async (id, data) => {
    if (!isFirebaseConfigured) throw new Error('Firebase não configurado')
    await updateDoc(doc(db, 'collections', id), data)
    await fetchCollections()
  }

  const deleteCollection = async (id) => {
    if (!isFirebaseConfigured) throw new Error('Firebase não configurado')
    await deleteDoc(doc(db, 'collections', id))
    await fetchCollections()
  }

  useEffect(() => {
    fetchCollections()
  }, [])

  return { collections, loading, error, addCollection, updateCollection, deleteCollection, fetchCollections }
}