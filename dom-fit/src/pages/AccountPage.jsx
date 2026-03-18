import { useState, useEffect } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { useOrders } from '../hooks/useOrders'
import { db } from '../lib/firebase'
import { doc, getDoc, updateDoc } from 'firebase/firestore'

function AccountPage() {
  const { user, logout } = useAuth()
  const { orders, loading: ordersLoading } = useOrders()
  const [profile, setProfile] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    addressNumber: '',
    addressComplement: '',
    neighborhood: '',
    city: '',
    state: '',
    zipCode: '',
    referencePoint: '',
  })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    const loadProfile = async () => {
      if (!user) return
      try {
        const userDoc = await getDoc(doc(db, 'users', user.uid))
        if (userDoc.exists()) {
          const data = userDoc.data()
          setProfile({
            name: data.name || '',
            email: user.email || '',
            phone: data.phone || '',
            address: data.address || '',
            addressNumber: data.addressNumber || '',
            addressComplement: data.addressComplement || '',
            neighborhood: data.neighborhood || '',
            city: data.city || '',
            state: data.state || '',
            zipCode: data.zipCode || '',
            referencePoint: data.referencePoint || '',
          })
        }
      } catch (error) {
        console.error('Error loading profile:', error)
      } finally {
        setLoading(false)
      }
    }
    loadProfile()
  }, [user])

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      await updateDoc(doc(db, 'users', user.uid), {
        name: profile.name,
        phone: profile.phone,
        address: profile.address,
        addressNumber: profile.addressNumber,
        addressComplement: profile.addressComplement,
        neighborhood: profile.neighborhood,
        city: profile.city,
        state: profile.state,
        zipCode: profile.zipCode,
        referencePoint: profile.referencePoint,
        updatedAt: new Date(),
      })
      alert('Perfil atualizado com sucesso!')
    } catch (error) {
      console.error('Error saving profile:', error)
      alert('Erro ao salvar perfil: ' + error.message)
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <p style={{ padding: 20 }}>Carregando...</p>
  if (!user) return <p style={{ padding: 20 }}>Acesso negado.</p>

  return (
    <div style={{ padding: '24px', maxWidth: 600, margin: '0 auto' }}>
      <h1>Minha Conta</h1>

      <section style={{ marginBottom: 48 }}>
        <h2>Informações Pessoais</h2>
        <form onSubmit={handleSave}>
          <div style={{ display: 'grid', gap: 16, maxWidth: 400 }}>
            <div>
              <label style={{ display: 'block', marginBottom: 4 }}>Nome</label>
              <input
                type="text"
                value={profile.name}
                onChange={e => setProfile({ ...profile, name: e.target.value })}
                required
                style={{ width: '100%', padding: '8px 12px' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: 4 }}>Email</label>
              <input
                type="email"
                value={profile.email}
                disabled
                style={{ width: '100%', padding: '8px 12px', background: '#f5f5f5' }}
              />
              <small style={{ color: '#666' }}>Email não pode ser alterado</small>
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: 4 }}>Telefone</label>
              <input
                type="tel"
                value={profile.phone}
                onChange={e => setProfile({ ...profile, phone: e.target.value })}
                style={{ width: '100%', padding: '8px 12px' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: 4 }}>Endereço</label>
              <input
                type="text"
                value={profile.address}
                onChange={e => setProfile({ ...profile, address: e.target.value })}
                required
                style={{ width: '100%', padding: '8px 12px' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: 4 }}>Número</label>
              <input
                type="text"
                value={profile.addressNumber}
                onChange={e => setProfile({ ...profile, addressNumber: e.target.value })}
                required
                style={{ width: '100%', padding: '8px 12px' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: 4 }}>Complemento</label>
              <input
                type="text"
                value={profile.addressComplement}
                onChange={e => setProfile({ ...profile, addressComplement: e.target.value })}
                required
                style={{ width: '100%', padding: '8px 12px' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: 4 }}>Bairro</label>
              <input
                type="text"
                value={profile.neighborhood}
                onChange={e => setProfile({ ...profile, neighborhood: e.target.value })}
                required
                style={{ width: '100%', padding: '8px 12px' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: 4 }}>Cidade</label>
              <input
                type="text"
                value={profile.city}
                onChange={e => setProfile({ ...profile, city: e.target.value })}
                required
                style={{ width: '100%', padding: '8px 12px' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: 4 }}>Estado</label>
              <input
                type="text"
                value={profile.state}
                onChange={e => setProfile({ ...profile, state: e.target.value })}
                required
                style={{ width: '100%', padding: '8px 12px' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: 4 }}>CEP</label>
              <input
                type="text"
                value={profile.zipCode}
                onChange={e => setProfile({ ...profile, zipCode: e.target.value })}
                required
                style={{ width: '100%', padding: '8px 12px' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: 4 }}>Ponto de referência</label>
              <input
                type="text"
                value={profile.referencePoint}
                onChange={e => setProfile({ ...profile, referencePoint: e.target.value })}
                required
                style={{ width: '100%', padding: '8px 12px' }}
              />
            </div>
            <button type="submit" disabled={saving} style={{ padding: '10px 20px' }}>
              {saving ? 'Salvando...' : 'Salvar Alterações'}
            </button>
          </div>
        </form>
      </section>

      <section style={{ marginBottom: 48 }}>
        <h2>Meus Pedidos</h2>
        {ordersLoading ? (
          <p style={{ color: '#888' }}>Carregando pedidos...</p>
        ) : orders.length === 0 ? (
          <p style={{ color: '#888' }}>Nenhum pedido realizado.</p>
        ) : (
          <div style={{ display: 'grid', gap: 16 }}>
            {orders.map(order => {
              const statusLabel = {
                pending: '⏳ Pendente',
                paid: '✅ Pago',
                shipped: '🚚 Enviado',
                completed: '✓ Concluído',
                failed: '✕ Falhou',
              }
              const statusColor = {
                pending: '#f57f17',
                paid: '#2e7d32',
                shipped: '#1565c0',
                completed: '#388e3c',
                failed: '#c62828',
              }
              const date = order.createdAt?.toDate?.()
                ? order.createdAt.toDate().toLocaleDateString('pt-BR')
                : '—'

              return (
                <div key={order.id} style={{
                  border: '1px solid #ddd', borderRadius: 8, padding: 16,
                  animation: 'fadeInUp 0.3s ease',
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                    <div>
                      <p style={{ margin: 0, fontSize: 13, color: '#888' }}>Pedido #{order.id.slice(-6).toUpperCase()}</p>
                      <p style={{ margin: '2px 0 0', fontSize: 12, color: '#aaa' }}>{date}</p>
                    </div>
                    <span style={{
                      padding: '4px 12px', borderRadius: 20, fontSize: 12, fontWeight: 600,
                      color: statusColor[order.status] || '#666',
                      background: `${statusColor[order.status] || '#666'}15`,
                    }}>
                      {statusLabel[order.status] || order.status}
                    </span>
                  </div>
                  <div style={{ display: 'grid', gap: 8 }}>
                    {order.items?.map((item, i) => (
                      <div key={i} style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                        {item.imageUrl && (
                          <img src={item.imageUrl} alt={item.name} style={{ width: 40, height: 40, objectFit: 'cover', borderRadius: 4 }} />
                        )}
                        <div style={{ flex: 1 }}>
                          <p style={{ margin: 0, fontSize: 13, fontWeight: 600 }}>{item.name}</p>
                          <p style={{ margin: 0, fontSize: 12, color: '#888' }}>Qtd: {item.quantity}</p>
                        </div>
                        <p style={{ margin: 0, fontSize: 13, fontWeight: 600 }}>
                          R$ {(item.price * item.quantity).toFixed(2).replace('.', ',')}
                        </p>
                      </div>
                    ))}
                  </div>
                  <div style={{ borderTop: '1px solid #eee', marginTop: 12, paddingTop: 8, textAlign: 'right' }}>
                    <strong>Total: R$ {(order.total || 0).toFixed(2).replace('.', ',')}</strong>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </section>

      <section>
        <h2>Configurações da Conta</h2>
        <button
          onClick={() => {
            if (confirm('Tem certeza que deseja sair?')) {
              logout()
            }
          }}
          style={{ padding: '10px 20px', background: '#dc3545', color: 'white', border: 'none', cursor: 'pointer' }}
        >
          Sair da Conta
        </button>
      </section>
    </div>
  )
}

export default AccountPage