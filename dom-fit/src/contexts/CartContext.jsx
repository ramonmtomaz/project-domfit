import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { db, isFirebaseConfigured } from '../lib/firebase'
import { doc, getDoc, setDoc } from 'firebase/firestore'
import { useAuth } from './AuthContext'

const CartContext = createContext(null)

const buildCartItemId = (productId, selectedSize = '', selectedColor = '') => `${productId}__${selectedSize || 'default'}__${selectedColor || 'default'}`

const normalizeCartItems = (items = []) => {
  return items.map(item => ({
    ...item,
    cartItemId: item.cartItemId || buildCartItemId(item.id, item.selectedSize, item.selectedColor),
  }))
}

export function CartProvider({ children }) {
  const { user } = useAuth()
  const [cart, setCart] = useState(() => {
    try {
      const saved = localStorage.getItem('cart')
      return saved ? normalizeCartItems(JSON.parse(saved)) : []
    } catch {
      return []
    }
  })
  const [loading, setLoading] = useState(false)

  // Load cart from Firebase when user logs in
  useEffect(() => {
    const loadCart = async () => {
      if (isFirebaseConfigured && user) {
        try {
          setLoading(true)
          const cartRef = doc(db, 'carts', user.uid)
          const cartSnap = await getDoc(cartRef)
          if (cartSnap.exists()) {
            const items = normalizeCartItems(cartSnap.data().items || [])
            setCart(items)
            localStorage.setItem('cart', JSON.stringify(items))
          }
        } catch (error) {
          console.error('Error loading cart:', error)
        } finally {
          setLoading(false)
        }
      }
    }
    loadCart()
  }, [user])

  const saveCart = useCallback(async (items) => {
    localStorage.setItem('cart', JSON.stringify(items))
    if (isFirebaseConfigured && user) {
      try {
        const cartRef = doc(db, 'carts', user.uid)
        await setDoc(cartRef, { items, updatedAt: new Date() })
      } catch (error) {
        console.error('Error saving cart to Firebase:', error)
      }
    }
  }, [user])

  const addToCart = useCallback(async (product, quantity = 1, selectedSize = '', selectedColor = '') => {
    setCart(prev => {
      const cartItemId = buildCartItemId(product.id, selectedSize, selectedColor)
      const existing = prev.find(item => (item.cartItemId || buildCartItemId(item.id, item.selectedSize, item.selectedColor)) === cartItemId)
      let newCart
      if (existing) {
        newCart = prev.map(item =>
          (item.cartItemId || buildCartItemId(item.id, item.selectedSize, item.selectedColor)) === cartItemId
            ? { ...item, quantity: item.quantity + quantity }
            : item
        )
      } else {
        newCart = [...prev, { ...product, selectedSize, selectedColor, cartItemId, quantity }]
      }
      saveCart(newCart)
      return newCart
    })
  }, [saveCart])

  const removeFromCart = useCallback(async (cartItemId) => {
    setCart(prev => {
      const newCart = prev.filter(item => (item.cartItemId || buildCartItemId(item.id, item.selectedSize, item.selectedColor)) !== cartItemId)
      saveCart(newCart)
      return newCart
    })
  }, [saveCart])

  const updateQuantity = useCallback(async (cartItemId, quantity) => {
    if (quantity <= 0) {
      removeFromCart(cartItemId)
      return
    }
    setCart(prev => {
      const newCart = prev.map(item =>
        (item.cartItemId || buildCartItemId(item.id, item.selectedSize, item.selectedColor)) === cartItemId ? { ...item, quantity } : item
      )
      saveCart(newCart)
      return newCart
    })
  }, [saveCart, removeFromCart])

  const clearCart = useCallback(async () => {
    setCart([])
    saveCart([])
  }, [saveCart])

  const getTotal = useCallback(() => {
    return cart.reduce((total, item) => {
      const price = parseFloat(item.price) || 0
      return total + price * item.quantity
    }, 0)
  }, [cart])

  const getItemCount = useCallback(() => {
    return cart.reduce((count, item) => count + item.quantity, 0)
  }, [cart])

  return (
    <CartContext.Provider value={{ cart, loading, addToCart, removeFromCart, updateQuantity, clearCart, getTotal, getItemCount }}>
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart must be used within CartProvider')
  return ctx
}
