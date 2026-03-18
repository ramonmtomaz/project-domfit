import { useCategories } from '../hooks/useCategories'
import { useProducts } from '../hooks/useProducts'
import { useCart } from '../contexts/CartContext'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

function CategoriesPage() {
  const { categories, loading } = useCategories()
  const { products, loading: loadingProducts, fetchProducts } = useProducts()
  const { addToCart } = useCart()
  const navigate = useNavigate()
  const [activeCategory, setActiveCategory] = useState(null)
  const [toast, setToast] = useState(null)

  const handleSelectCategory = (name) => {
    setActiveCategory(name)
    fetchProducts({ category: name })
  }

  const handleAddToCart = (product) => {
    addToCart(product)
    setToast(product.name)
    setTimeout(() => setToast(null), 2200)
  }

  return (
    <section className="content-section">
      <div className="section-head">
        <h2>Categorias DOM FIT</h2>
      </div>

      {loading ? (
        <p>Carregando categorias...</p>
      ) : categories.length === 0 ? (
        <p>Nenhuma categoria cadastrada ainda.</p>
      ) : (
        <div className="category-grid">
          {categories.map((cat) => (
            <article
              className={`category-card${activeCategory === cat.name ? ' is-active' : ''}`}
              key={cat.id}
            >
              {cat.imageUrl && (
                <img src={cat.imageUrl} alt={cat.name} className="category-card-image" />
              )}
              <div className="category-card-copy">
                <h3>{cat.name}</h3>
                <button type="button" onClick={() => handleSelectCategory(cat.name)}>
                  Ver produtos
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {activeCategory && (
        <div style={{ marginTop: 32 }}>
          <h3 style={{ marginBottom: 16 }}>{activeCategory}</h3>
          {loadingProducts ? (
            <p>Carregando...</p>
          ) : products.length === 0 ? (
            <p style={{ color: '#888' }}>Nenhum produto nesta categoria.</p>
          ) : (
            <div className="product-grid">
              {products.map(p => (
                <article className="product-card" key={p.id}>
                  <button type="button" className="product-card-link" onClick={() => navigate(`/produto/${p.id}`)}>
                    {(p.images?.[0] || p.imageUrl) && <img src={p.images?.[0] || p.imageUrl} alt={p.name} style={{ width: '100%', aspectRatio: '3/4', objectFit: 'cover', borderRadius: 4 }} />}
                  </button>
                  <button type="button" className="product-card-title" onClick={() => navigate(`/produto/${p.id}`)}>
                    <h4 style={{ margin: '8px 0 2px', fontSize: '0.9rem' }}>{p.name}</h4>
                  </button>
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
          )}
        </div>
      )}

      {toast && <div className="toast-added">✓ {toast} adicionado ao carrinho</div>}
    </section>
  )
}

export default CategoriesPage
