import { useNavigate } from 'react-router-dom'

function PendingPage() {
  const navigate = useNavigate()

  return (
    <div style={{ padding: '60px 24px', textAlign: 'center', maxWidth: 500, margin: '0 auto' }}>
      <div style={{
        width: 80, height: 80, borderRadius: '50%', background: '#fff8e1',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        margin: '0 auto 24px', fontSize: 40,
      }}>
        ⏳
      </div>
      <h1 style={{ color: '#f57f17', marginBottom: 12 }}>Pagamento Pendente</h1>
      <p style={{ fontSize: 16, color: '#555', marginBottom: 8 }}>
        Seu pagamento está sendo processado.
      </p>
      <p style={{ fontSize: 14, color: '#888', marginBottom: 32 }}>
        Assim que for confirmado, o status do pedido será atualizado automaticamente.
        Você pode acompanhar na página "Minha Conta".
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

export default PendingPage
