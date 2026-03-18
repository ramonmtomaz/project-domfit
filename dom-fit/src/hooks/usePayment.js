import { useState } from 'react'
import { createCheckoutPreference, isMercadoPagoConfigured } from '../lib/mercadoPago'

export function usePayment() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const createPayment = async (items, orderId, shipping = 0) => {
    if (!isMercadoPagoConfigured) {
      setError('Mercado Pago não configurado')
      return null
    }

    try {
      setLoading(true)
      setError(null)

      const mpItems = items.map(item => ({
        title: item.name || item.title,
        quantity: item.quantity,
        unit_price: parseFloat(item.price) || 0,
      }))

      if (shipping > 0) {
        mpItems.push({
          title: 'Frete',
          quantity: 1,
          unit_price: parseFloat(shipping) || 0,
        })
      }

      const response = await createCheckoutPreference(mpItems, orderId)

      if (response.init_point) {
        window.location.href = response.init_point
      }

      return response
    } catch (err) {
      setError(err.message || 'Erro ao processar pagamento')
      console.error('Payment error:', err)
      return null
    } finally {
      setLoading(false)
    }
  }

  return {
    createPayment,
    loading,
    error,
  }
}