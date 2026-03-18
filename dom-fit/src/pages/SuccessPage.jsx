import { useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useCart } from '../contexts/CartContext'
import { useAuth } from '../contexts/AuthContext'
import { db } from '../lib/firebase'
import { doc, updateDoc, serverTimestamp } from 'firebase/firestore'

function SuccessPage() {
  const { clearCart } = useCart()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()

  useEffect(() => {
    const markOrderPaid = async () => {
      // Mercado Pago returns external_reference (orderId) in query params
      const externalRef = searchParams.get('external_reference')
      const paymentId = searchParams.get('payment_id')
      const status = searchParams.get('collection_status') || searchParams.get('status')

      if (externalRef) {
        try {
          await updateDoc(doc(db, 'orders', externalRef), {
            status: 'paid',
            mpPaymentId: paymentId || '',
            mpStatus: status || 'approved',
            paidAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          })
        } catch (err) {
          console.error('Error updating order:', err)
        }
      }

      // Clear cart after successful payment
      clearCart()
    }

    markOrderPaid()
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div style={{ padding: '60px 24px', textAlign: 'center', maxWidth: 500, margin: '0 auto' }}>
      <div style={{
        width: 80, height: 80, borderRadius: '50%', background: '#e8f5e9',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        margin: '0 auto 24px', fontSize: 40,
      }}>
        ✓
      </div>
      <h1 style={{ color: '#2e7d32', marginBottom: 12 }}>Pagamento Aprovado!</h1>
      <p style={{ fontSize: 16, color: '#555', marginBottom: 8 }}>
        Seu pedido foi confirmado com sucesso.
      </p>
      <p style={{ fontSize: 14, color: '#888', marginBottom: 32 }}>
        Você pode acompanhar o status do seu pedido na página "Minha Conta".
      </p>
      <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
        <button
          onClick={() => navigate('/conta')}
          style={{
            padding: '12px 24px', background: '#1a1a1a', color: '#fff',
            border: 'none', borderRadius: 8, cursor: 'pointer', fontSize: 14,
          }}
        >
          Ver Meus Pedidos
        </button>
        <button
          onClick={() => navigate('/')}
          style={{
            padding: '12px 24px', background: '#f5f5f5', color: '#333',
            border: '1px solid #ddd', borderRadius: 8, cursor: 'pointer', fontSize: 14,
          }}
        >
          Continuar Comprando
        </button>
      </div>
    </div>
  )
}

export default SuccessPage
