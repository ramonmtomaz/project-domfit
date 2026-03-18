import { useNavigate } from 'react-router-dom'

function FailurePage() {
  const navigate = useNavigate()

  return (
    <div style={{ padding: '60px 24px', textAlign: 'center', maxWidth: 500, margin: '0 auto' }}>
      <div style={{
        width: 80, height: 80, borderRadius: '50%', background: '#ffebee',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        margin: '0 auto 24px', fontSize: 40,
      }}>
        ✕
      </div>
      <h1 style={{ color: '#c62828', marginBottom: 12 }}>Pagamento não aprovado</h1>
      <p style={{ fontSize: 16, color: '#555', marginBottom: 8 }}>
        Houve um problema com o seu pagamento.
      </p>
      <p style={{ fontSize: 14, color: '#888', marginBottom: 32 }}>
        Tente novamente ou escolha outra forma de pagamento.
      </p>
      <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
        <button
          onClick={() => navigate('/')}
          style={{
            padding: '12px 24px', background: '#1a1a1a', color: '#fff',
            border: 'none', borderRadius: 8, cursor: 'pointer', fontSize: 14,
          }}
        >
          Voltar à Loja
        </button>
      </div>
    </div>
  )
}

export default FailurePage
