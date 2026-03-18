import { useProducts } from '../hooks/useProducts'
import { useCollections } from '../hooks/useCollections'
import { useCart } from '../contexts/CartContext'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

function CollectionsPage() {
  const { products, loading } = useProducts()
  const { collections } = useCollections()
  const { addToCart } = useCart()
  const navigate = useNavigate()
  const [selectedCollection, setSelectedCollection] = useState('')
  const [toast, setToast] = useState(null)

  const filteredProducts = selectedCollection
    ? products.filter(p => p.collection === selectedCollection)
    : products

  const productsByCollection = filteredProducts.reduce((acc, product) => {
    const key = product.collection?.trim() || 'Sem coleção'
    if (!acc[key]) acc[key] = []
    acc[key].push(product)
    return acc
  }, {})

  const knownCollectionOrder = collections.map(col => col.name)
  const orderedCollections = Object.keys(productsByCollection).sort((a, b) => {
    if (a === 'Sem coleção') return 1
    if (b === 'Sem coleção') return -1

    const aIndex = knownCollectionOrder.indexOf(a)
    const bIndex = knownCollectionOrder.indexOf(b)
    if (aIndex !== -1 && bIndex !== -1) return aIndex - bIndex
    if (aIndex !== -1) return -1
    if (bIndex !== -1) return 1
    return a.localeCompare(b, 'pt-BR')
  })

  const handleAddToCart = (product) => {
    addToCart(product)
    setToast(product.name)
    setTimeout(() => setToast(null), 2200)
  }

  return (
    <section className="content-section">
      <div className="section-head">
        <h2>Coleções</h2>
        {collections.length > 0 && (
          <select
            value={selectedCollection}
            onChange={e => setSelectedCollection(e.target.value)}
            style={{ marginLeft: 16, padding: '6px 10px', borderRadius: 4 }}
          >
            <option value="">Todas as coleções</option>
            {collections.map(col => (
              <option key={col.id} value={col.name}>{col.name}</option>
            ))}
          </select>
        )}
      </div>

      {loading ? (
        <p>Carregando produtos...</p>
      ) : filteredProducts.length === 0 ? (
        <p style={{ color: '#888' }}>Nenhum produto disponível no momento.</p>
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
                    <p style={{ margin: '0 0 4px', fontSize: 13, color: '#666' }}>{p.category}{p.collection ? ` · ${p.collection}` : ''}</p>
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

export default CollectionsPage
