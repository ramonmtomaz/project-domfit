import { useState, useEffect } from 'react'
import { db, isFirebaseConfigured } from '../lib/firebase'
import {
  collection,
  getDocs,
  doc,
  getDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
} from 'firebase/firestore'

export function useProducts() {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchProducts = async (filters = {}) => {
    if (!isFirebaseConfigured) {
      setError('Firebase não configurado')
      setLoading(false)
      return
    }

    try {
      setLoading(true)
      let q = collection(db, 'products')

      // Apply filters
      if (filters.category) {
        q = query(q, where('category', '==', filters.category))
      }

      if (filters.collection) {
        q = query(q, where('collection', '==', filters.collection))
      }

      if (filters.featured) {
        q = query(q, where('featured', '==', true))
      }

      if (filters.newArrival) {
        q = query(q, where('newArrival', '==', true))
      }

      q = query(q, orderBy('createdAt', 'desc'), limit(50))

      const querySnapshot = await getDocs(q)
      const productsData = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
      }))

      setProducts(productsData)
      setError(null)
    } catch (err) {
      setError(err.message)
      console.error('Error fetching products:', err)
    } finally {
      setLoading(false)
    }
  }

  const getProduct = async (id) => {
    if (!isFirebaseConfigured) {
      throw new Error('Firebase não configurado')
    }

    try {
      const docRef = doc(db, 'products', id)
      const docSnap = await getDoc(docRef)

      if (docSnap.exists()) {
        return { id: docSnap.id, ...docSnap.data() }
      } else {
        throw new Error('Produto não encontrado')
      }
    } catch (err) {
      console.error('Error getting product:', err)
      throw err
    }
  }

  const addProduct = async (productData) => {
    if (!isFirebaseConfigured) {
      throw new Error('Firebase não configurado')
    }

    try {
      const docRef = await addDoc(collection(db, 'products'), {
        ...productData,
        createdAt: new Date(),
        updatedAt: new Date(),
      })
      await fetchProducts() // Refresh the list
      return docRef.id
    } catch (err) {
      console.error('Error adding product:', err)
      throw err
    }
  }

  const updateProduct = async (id, productData) => {
    if (!isFirebaseConfigured) {
      throw new Error('Firebase não configurado')
    }

    try {
      const docRef = doc(db, 'products', id)
      await updateDoc(docRef, {
        ...productData,
        updatedAt: new Date(),
      })
      await fetchProducts() // Refresh the list
    } catch (err) {
      console.error('Error updating product:', err)
      throw err
    }
  }

  const deleteProduct = async (id) => {
    if (!isFirebaseConfigured) {
      throw new Error('Firebase não configurado')
    }

    try {
      await deleteDoc(doc(db, 'products', id))
      await fetchProducts() // Refresh the list
    } catch (err) {
      console.error('Error deleting product:', err)
      throw err
    }
  }

  useEffect(() => {
    fetchProducts()
  }, [])

  return {
    products,
    loading,
    error,
    fetchProducts,
    getProduct,
    addProduct,
    updateProduct,
    deleteProduct,
  }
}