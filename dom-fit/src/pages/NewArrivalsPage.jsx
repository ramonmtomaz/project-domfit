import { useProducts } from '../hooks/useProducts'
import { useCart } from '../contexts/CartContext'
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'

function NewArrivalsPage() {
  const { products, loading, fetchProducts } = useProducts()
  const { addToCart } = useCart()
  const navigate = useNavigate()
  const [toast, setToast] = useState(null)

  useEffect(() => {
    fetchProducts({ newArrival: true })
  }, [])

  const handleAddToCart = (product) => {
    addToCart(product)
    setToast(product.name)
    setTimeout(() => setToast(null), 2200)
  }

  const productsByCollection = products.reduce((acc, product) => {
    const key = product.collection?.trim() || 'Sem coleção'
    if (!acc[key]) acc[key] = []
    acc[key].push(product)
    return acc
  }, {})

  const orderedCollections = Object.keys(productsByCollection).sort((a, b) => {
    if (a === 'Sem coleção') return 1
    if (b === 'Sem coleção') return -1
    return a.localeCompare(b, 'pt-BR')
  })

  return (
    <section className="content-section">
      <div className="section-head">
        <h2>Lançamentos</h2>
      </div>

      {loading ? (
        <p>Carregando lançamentos...</p>
      ) : products.length === 0 ? (
        <p style={{ color: '#888' }}>Nenhum lançamento disponível no momento.</p>
      ) : (
        <div style={{ display: 'grid', gap: 24 }}>
          {orderedCollections.map(collectionName => (
            <section key={collectionName}>
              <h3 style={{ margin: '0 0 10px', fontSize: '1rem', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                {collectionName}
              </h3>
              <div className="product-grid">
                {productsByCollection[collectionName].map(p => (
                  <article className="product-card" key={p.id}>
                    <button type="button" className="product-card-link" onClick={() => navigate(`/produto/${p.id}`)}>
                      {(p.images?.[0] || p.imageUrl) && (
                        <img src={p.images?.[0] || p.imageUrl} alt={p.name} style={{ width: '100%', aspectRatio: '3/4', objectFit: 'cover', borderRadius: 4 }} />
                      )}
                    </button>
                    <button type="button" className="product-card-title" onClick={() => navigate(`/produto/${p.id}`)}>
                      <h3 style={{ margin: '8px 0 2px', fontSize: '0.9rem' }}>{p.name}</h3>
                    </button>
                    <p style={{ margin: '0 0 4px', fontSize: 13, color: '#666' }}>{p.category}</p>
                    <strong style={{ fontSize: '0.9rem' }}>R$ {parseFloat(p.price).toFixed(2).replace('.', ',')}</strong>
                    <button type="button" className="product-secondary-action" onClick={() => navigate(`/produto/${p.id}`)}>
                      Ver produto
                    </button>
                    <button
                      type="button"
                      onClick={() => handleAddToCart(p)}
                      style={{ marginTop: 8, width: '100%', padding: '8px', cursor: 'pointer', background: '#d7b676', border: 'none', fontWeight: 600, borderRadius: 4 }}
                    >
                      Adicionar ao carrinho
                    </button>
                  </article>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}

      {toast && <div className="toast-added">✓ {toast} adicionado ao carrinho</div>}
    </section>
  )
}

export default NewArrivalsPage
