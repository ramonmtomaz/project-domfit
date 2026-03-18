import { useState, useEffect, useCallback } from 'react'
import { db, isFirebaseConfigured } from '../lib/firebase'
import {
  collection,
  addDoc,
  getDocs,
  doc,
  updateDoc,
  query,
  where,
  orderBy,
  onSnapshot,
  serverTimestamp,
} from 'firebase/firestore'
import { useAuth } from '../contexts/AuthContext'

export function useOrders() {
  const { user, isAdmin } = useAuth()
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)

  // Listen to orders in real-time
  useEffect(() => {
    if (!isFirebaseConfigured || !user) {
      setLoading(false)
      return
    }

    let q
    if (isAdmin) {
      // Admin sees all orders
      q = query(collection(db, 'orders'), orderBy('createdAt', 'desc'))
    } else {
      // Regular user sees only their orders
      q = query(
        collection(db, 'orders'),
        where('userId', '==', user.uid),
        orderBy('createdAt', 'desc')
      )
    }

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const ordersData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
      }))
      setOrders(ordersData)
      setLoading(false)
    }, (error) => {
      console.error('Error listening to orders:', error)
      setLoading(false)
    })

    return () => unsubscribe()
  }, [user, isAdmin])

  // Create a new order
  const createOrder = useCallback(async ({ items, subtotal = 0, shipping = 0, total, phone, address, addressData = {}, userName, userEmail }) => {
    if (!isFirebaseConfigured || !user) throw new Error('Usuário não autenticado')

    const orderData = {
      userId: user.uid,
      userEmail: userEmail || user.email,
      userName: userName || user.displayName || '',
      phone,
      address,
      addressData,
      items: items.map(item => ({
        id: item.id,
        name: item.name,
        price: parseFloat(item.price),
        quantity: item.quantity,
        imageUrl: item.imageUrl || '',
      })),
      subtotal,
      shipping,
      total,
      status: 'pending', // pending → paid → shipped → completed
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    }

    const docRef = await addDoc(collection(db, 'orders'), orderData)
    return docRef.id
  }, [user])

  // Update order status (admin only)
  const updateOrderStatus = useCallback(async (orderId, newStatus) => {
    if (!isFirebaseConfigured) return
    const orderRef = doc(db, 'orders', orderId)
    await updateDoc(orderRef, {
      status: newStatus,
      updatedAt: serverTimestamp(),
    })
  }, [])

  // Update order with payment info
  const updateOrderPayment = useCallback(async (orderId, paymentData) => {
    if (!isFirebaseConfigured) return
    const orderRef = doc(db, 'orders', orderId)
    await updateDoc(orderRef, {
      ...paymentData,
      updatedAt: serverTimestamp(),
    })
  }, [])

  return {
    orders,
    loading,
    createOrder,
    updateOrderStatus,
    updateOrderPayment,
  }
}
