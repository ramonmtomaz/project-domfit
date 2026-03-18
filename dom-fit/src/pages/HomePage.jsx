import { Swiper, SwiperSlide } from 'swiper/react'
import { Autoplay } from 'swiper/modules'
import 'swiper/css'
import { useProducts } from '../hooks/useProducts'
import { useCategories } from '../hooks/useCategories'
import { useCollections } from '../hooks/useCollections'
import { useCart } from '../contexts/CartContext'
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'

function HomePage() {
  const { products: featured, fetchProducts: fetchFeatured } = useProducts()
  const { categories } = useCategories()
  const { collections } = useCollections()
  const { addToCart } = useCart()
  const navigate = useNavigate()
  const [toast, setToast] = useState(null)

  useEffect(() => {
    fetchFeatured({ featured: true })
  }, [])

  const handleAddToCart = (product) => {
    addToCart(product)
    setToast(product.name)
    setTimeout(() => setToast(null), 2200)
  }

  const featuredOnly = featured.filter(product => product.featured === true)
  const activeCollectionBanners = collections.filter(collection => collection.active && collection.bannerImageUrl)

  return (
    <>
      <section className="banner-section">
        {activeCollectionBanners.length > 0 ? (
          <Swiper
            modules={[Autoplay]}
            autoplay={{ delay: 3200, disableOnInteraction: false }}
            loop={activeCollectionBanners.length > 1}
            slidesPerView={1}
            spaceBetween={0}
          >
            {activeCollectionBanners.map(collection => (
              <SwiperSlide key={collection.id}>
                <img src={collection.bannerImageUrl} alt={`Coleção ${collection.name}`} className="banner-img" />
              </SwiperSlide>
            ))}
          </Swiper>
        ) : (
          <img src="/banner.png" alt="Banner Dom Fit" className="banner-img" />
        )}
        <div className="banner-buttons">
          <button className="banner-btn banner-btn--primary" onClick={() => navigate('/lancamentos')}>Ver Lançamentos</button>
          <button className="banner-btn banner-btn--primary" onClick={() => navigate('/colecoes')}>Ver Coleções</button>
          <button className="banner-btn banner-btn--secondary" onClick={() => navigate('/categorias')}>Explorar Categorias</button>
        </div>
      </section>

      {featuredOnly.length > 0 && (
        <section className="products-section">
          <div className="section-head">
            <h2>Destaques</h2>
          </div>
          <Swiper
            modules={[Autoplay]}
            autoplay={{ delay: 2600, disableOnInteraction: false }}
            loop={featuredOnly.length > 1}
            spaceBetween={16}
            breakpoints={{
              320: { slidesPerView: 1.2 },
              768: { slidesPerView: 2.2 },
              1024: { slidesPerView: 3.2 },
            }}
          >
            {featuredOnly.map(product => (
              <SwiperSlide key={product.id}>
                <article className="product-card">
                  <button type="button" className="product-card-link" onClick={() => navigate(`/produto/${product.id}`)}>
                    {(product.images?.[0] || product.imageUrl) && (
                      <img src={product.images?.[0] || product.imageUrl} alt={product.name} style={{ width: '100%', aspectRatio: '3/4', objectFit: 'cover', borderRadius: 4 }} />
                    )}
                  </button>
                  <button type="button" className="product-card-title" onClick={() => navigate(`/produto/${product.id}`)}>
                    <h3 style={{ margin: '8px 0 2px', fontSize: '0.95rem' }}>{product.name}</h3>
                  </button>
                  <p style={{ margin: '0 0 4px', fontSize: 13, color: '#666' }}>{product.category}</p>
                  <strong style={{ fontSize: '0.9rem' }}>R$ {parseFloat(product.price).toFixed(2).replace('.', ',')}</strong>
                  <button
                    type="button"
                    onClick={() => navigate(`/produto/${product.id}`)}
                    className="product-secondary-action"
                  >
                    Ver produto
                  </button>
                  <button
                    type="button"
                    onClick={() => handleAddToCart(product)}
                    style={{ marginTop: 8, width: '100%', padding: '8px', cursor: 'pointer', background: '#d7b676', border: 'none', fontWeight: 600, borderRadius: 4 }}
                  >
                    Adicionar ao carrinho
                  </button>
                </article>
              </SwiperSlide>
            ))}
          </Swiper>
        </section>
      )}

      {categories.length > 0 && (
        <section className="category-section">
          <div className="section-head">
            <h2>Categorias</h2>
          </div>
          <div className="category-grid">
            {categories.map(cat => (
              <article
                className="category-card"
                key={cat.id}
                style={{ cursor: 'pointer' }}
                onClick={() => navigate('/categorias')}
              >
                {cat.imageUrl && (
                  <img src={cat.imageUrl} alt={cat.name} className="category-card-image" />
                )}
                <div className="category-card-copy">
                  <h3>{cat.name}</h3>
                  <span style={{ fontSize: 12, color: '#888' }}>Ver produtos →</span>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {toast && <div className="toast-added">✓ {toast} adicionado ao carrinho</div>}
    </>
  )
}

export default HomePage
