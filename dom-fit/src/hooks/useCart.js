import { useState, useEffect } from 'react'
import { db, auth, isFirebaseConfigured } from '../lib/firebase'
import { doc, getDoc, setDoc, updateDoc } from 'firebase/firestore'

export function useCart() {
  const [cart, setCart] = useState([])
  const [loading, setLoading] = useState(false)

  const loadCart = async () => {
    try {
      setLoading(true)
      if (isFirebaseConfigured && auth.currentUser) {
        const cartRef = doc(db, 'carts', auth.currentUser.uid)
        const cartSnap = await getDoc(cartRef)
        if (cartSnap.exists()) {
          setCart(cartSnap.data().items || [])
        } else {
          setCart([])
        }
      } else {
        // Load from localStorage for non-logged users
        const localCart = localStorage.getItem('cart')
        setCart(localCart ? JSON.parse(localCart) : [])
      }
    } catch (error) {
      console.error('Error loading cart:', error)
      // Fallback to localStorage
      const localCart = localStorage.getItem('cart')
      setCart(localCart ? JSON.parse(localCart) : [])
    } finally {
      setLoading(false)
    }
  }

  const saveCart = async (items) => {
    try {
      if (isFirebaseConfigured && auth.currentUser) {
        const cartRef = doc(db, 'carts', auth.currentUser.uid)
        await setDoc(cartRef, {
          items,
          updatedAt: new Date(),
        })
      } else {
        // Save to localStorage for non-logged users
        localStorage.setItem('cart', JSON.stringify(items))
      }
    } catch (error) {
      console.error('Error saving cart:', error)
      // Fallback to localStorage
      localStorage.setItem('cart', JSON.stringify(items))
    }
  }

  const addToCart = async (product, quantity = 1) => {
    const existingItem = cart.find(item => item.id === product.id)

    let newCart
    if (existingItem) {
      newCart = cart.map(item =>
        item.id === product.id
          ? { ...item, quantity: item.quantity + quantity }
          : item
      )
    } else {
      newCart = [...cart, { ...product, quantity }]
    }

    setCart(newCart)
    await saveCart(newCart)
  }

  const removeFromCart = async (productId) => {
    const newCart = cart.filter(item => item.id !== productId)
    setCart(newCart)
    await saveCart(newCart)
  }

  const updateQuantity = async (productId, quantity) => {
    if (quantity <= 0) {
      await removeFromCart(productId)
      return
    }

    const newCart = cart.map(item =>
      item.id === productId ? { ...item, quantity } : item
    )
    setCart(newCart)
    await saveCart(newCart)
  }

  const clearCart = async () => {
    setCart([])
    await saveCart([])
  }

  const getTotal = () => {
    return cart.reduce((total, item) => {
      const price = parseFloat(item.price) || 0
      return total + (price * item.quantity)
    }, 0)
  }

  const getItemCount = () => {
    return cart.reduce((count, item) => count + item.quantity, 0)
  }

  useEffect(() => {
    loadCart()
  }, [auth.currentUser])

  return {
    cart,
    loading,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    getTotal,
    getItemCount,
  }
}