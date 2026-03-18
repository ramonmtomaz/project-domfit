import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useCart } from '../contexts/CartContext'
import { db, isFirebaseConfigured } from '../lib/firebase'
import { getColorLabel } from '../lib/productOptions'
import { doc, getDoc } from 'firebase/firestore'

const SIZE_GUIDE = [
  { size: 'P', busto: '85 - 90 cm', cintura: '65 - 69 cm', quadril: '93 - 97 cm' },
  { size: 'M', busto: '91 - 95 cm', cintura: '70 - 74 cm', quadril: '98 a 104 cm' },
  { size: 'G', busto: '96 - 102 cm', cintura: '75 - 78 cm', quadril: '105 a 109 cm' },
]

function ProductPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { addToCart } = useCart()
  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selectedImage, setSelectedImage] = useState('')
  const [selectedColor, setSelectedColor] = useState('')
  const [selectedSize, setSelectedSize] = useState('')
  const [toast, setToast] = useState(null)

  useEffect(() => {
    let mounted = true

    const loadProduct = async () => {
      setLoading(true)
      setError('')

      try {
        if (!isFirebaseConfigured) throw new Error('Firebase não configurado')

        const productDoc = await getDoc(doc(db, 'products', id))
        if (!productDoc.exists()) throw new Error('Produto não encontrado')

        const data = { id: productDoc.id, ...productDoc.data() }
        if (!mounted) return

        const images = data.images?.length ? data.images : (data.imageUrl ? [data.imageUrl] : [])
        setProduct({ ...data, images, imageUrl: images[0] || data.imageUrl || '' })
        setSelectedImage(images[0] || '')
        setSelectedColor(data.colors?.[0] || '')
        setSelectedSize(data.sizes?.[0] || '')
      } catch (err) {
        if (mounted) setError(err.message || 'Erro ao carregar produto.')
      } finally {
        if (mounted) setLoading(false)
      }
    }

    loadProduct()
    return () => { mounted = false }
  }, [id])

  const handleAddToCart = () => {
    if (!product) return
    if (product.colors?.length > 0 && !selectedColor) {
      alert('Selecione uma cor antes de adicionar ao carrinho.')
      return
    }
    if (product.sizes?.length > 0 && !selectedSize) {
      alert('Selecione um tamanho antes de adicionar ao carrinho.')
      return
    }

    addToCart(product, 1, selectedSize, selectedColor)
    setToast(product.name)
    setTimeout(() => setToast(null), 2200)
  }

  if (loading) {
    return (
      <section className="content-section">
        <p>Carregando produto...</p>
      </section>
    )
  }

  if (error || !product) {
    return (
      <section className="content-section">
        <div className="section-head">
          <h2>Produto</h2>
        </div>
        <p style={{ color: '#888' }}>{error || 'Produto não encontrado.'}</p>
        <button type="button" className="product-back-button" onClick={() => navigate(-1)}>
          Voltar
        </button>
      </section>
    )
  }

  const galleryImages = product.images?.length ? product.images : (product.imageUrl ? [product.imageUrl] : [])
  const currentImage = selectedImage || galleryImages[0] || ''

  return (
    <>
      <section className="product-detail-section">
        <button type="button" className="product-back-button" onClick={() => navigate(-1)}>
          ← Voltar
        </button>

        <div className="product-detail-layout">
          <div className="product-gallery">
            {currentImage ? (
              <img src={currentImage} alt={product.name} className="product-gallery-main" />
            ) : (
              <div className="product-gallery-empty">Sem imagem</div>
            )}

            {galleryImages.length > 0 && (
              <div className="product-gallery-thumbs">
                {galleryImages.map((image, index) => (
                  <button
                    key={`${image}_${index}`}
                    type="button"
                    className={`product-thumb${currentImage === image ? ' is-active' : ''}`}
                    onClick={() => setSelectedImage(image)}
                    aria-label={`Ver imagem ${index + 1} de ${product.name}`}
                  >
                    <img src={image} alt={`${product.name} ${index + 1}`} />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="product-detail-copy">
            <p className="product-detail-eyebrow">{product.category}{product.collection ? ` · ${product.collection}` : ''}</p>
            <h1>{product.name}</h1>
            <strong className="product-detail-price">R$ {parseFloat(product.price || 0).toFixed(2).replace('.', ',')}</strong>
            {product.description && <p className="product-detail-description">{product.description}</p>}

            {product.colors?.length > 0 && (
              <div className="product-detail-block">
                <span className="product-detail-label">Cores disponíveis</span>
                <div className="product-detail-colors">
                  {product.colors.map(color => (
                    <button
                      key={color}
                      type="button"
                      className={`product-detail-color${selectedColor === color ? ' is-active' : ''}`}
                      title={getColorLabel(color)}
                      onClick={() => setSelectedColor(color)}
                    >
                      <span className="product-detail-color-dot" style={{ background: color }} />
                      {getColorLabel(color)}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {product.sizes?.length > 0 && (
              <div className="product-detail-block">
                <span className="product-detail-label">Tamanhos disponíveis</span>
                <div className="product-size-picker">
                  {product.sizes.map(size => (
                    <button
                      key={size}
                      type="button"
                      className={`product-size-chip${selectedSize === size ? ' is-active' : ''}`}
                      onClick={() => setSelectedSize(size)}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="product-detail-meta">
              <span>Estoque: {product.stock ?? 0}</span>
              {galleryImages.length > 0 && <span>{galleryImages.length} fotos</span>}
              {selectedColor && <span>Cor selecionada: {getColorLabel(selectedColor)}</span>}
              {selectedSize && <span>Tamanho selecionado: {selectedSize}</span>}
            </div>

            <button type="button" className="product-detail-cta" onClick={handleAddToCart}>
              Adicionar ao carrinho
            </button>
          </div>
        </div>

        <div className="product-measure-guide">
          <div className="section-head product-measure-head">
            <h2>Guia de Medidas</h2>
          </div>
          <div className="measure-table-wrap">
            <table className="measure-table">
              <thead>
                <tr>
                  <th>Tamanho</th>
                  <th>Busto</th>
                  <th>Cintura</th>
                  <th>Quadril</th>
                </tr>
              </thead>
              <tbody>
                {SIZE_GUIDE.map(row => (
                  <tr key={row.size}>
                    <td>{row.size}</td>
                    <td>{row.busto}</td>
                    <td>{row.cintura}</td>
                    <td>{row.quadril}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {toast && <div className="toast-added">✓ {toast} adicionado ao carrinho</div>}
    </>
  )
}

export default ProductPage
