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

export function useCategories() {
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchCategories = async () => {
    if (!isFirebaseConfigured) {
      setError('Firebase não configurado')
      setLoading(false)
      return
    }

    try {
      setLoading(true)
      const q = query(collection(db, 'categories'), orderBy('name', 'asc'))
      const snapshot = await getDocs(q)
      setCategories(snapshot.docs.map(d => ({ id: d.id, ...d.data() })))
      setError(null)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const addCategory = async ({ name, imageUrl = '' }) => {
    if (!isFirebaseConfigured) throw new Error('Firebase não configurado')
    const trimmed = name.trim().toUpperCase()
    if (!trimmed) throw new Error('Nome inválido')
    const docRef = await addDoc(collection(db, 'categories'), {
      name: trimmed,
      imageUrl,
      createdAt: new Date(),
    })
    await fetchCategories()
    return docRef.id
  }

  const updateCategory = async (id, data) => {
    if (!isFirebaseConfigured) throw new Error('Firebase não configurado')
    await updateDoc(doc(db, 'categories', id), data)
    await fetchCategories()
  }

  const deleteCategory = async (id) => {
    if (!isFirebaseConfigured) throw new Error('Firebase não configurado')
    await deleteDoc(doc(db, 'categories', id))
    await fetchCategories()
  }

  useEffect(() => {
    fetchCategories()
  }, [])

  return { categories, loading, error, addCategory, updateCategory, deleteCategory, fetchCategories }
}
