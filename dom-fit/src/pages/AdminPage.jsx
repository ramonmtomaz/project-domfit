import { useState } from 'react'
import { useProducts } from '../hooks/useProducts'
import { useCategories } from '../hooks/useCategories'
import { useCollections } from '../hooks/useCollections'
import { useOrders } from '../hooks/useOrders'
import { useAuth } from '../contexts/AuthContext'
import { storage } from '../lib/firebase-storage'
import { PRESET_COLORS, LIGHT_COLORS, SIZE_OPTIONS } from '../lib/productOptions'
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage'

const EMPTY_PRODUCT    = { name: '', category: '', collection: '', price: '', description: '', stock: '', colors: [], sizes: [], featured: false, newArrival: false, imageUrl: '', images: [] }
const EMPTY_COLLECTION = { name: '', active: true, isLaunch: false, bannerImageUrl: '' }
const EMPTY_CATEGORY   = { name: '', imageUrl: '' }

function AdminPage() {
  const { products, loading: loadingProducts, addProduct, updateProduct, deleteProduct } = useProducts()
  const { categories, loading: loadingCategories, addCategory, updateCategory, deleteCategory } = useCategories()
  const { collections, loading: loadingCollections, addCollection, updateCollection, deleteCollection } = useCollections()
  const { orders, loading: loadingOrders, updateOrderStatus } = useOrders()
  const { isAdmin, loading: authLoading } = useAuth()

  const [activeTab, setActiveTab] = useState('colecoes')

  // ── Collection state ──
  const [collectionForm, setCollectionForm]             = useState(EMPTY_COLLECTION)
  const [collectionBannerFile, setCollectionBannerFile] = useState(null)
  const [editingCollectionId, setEditingCollectionId]   = useState(null)
  const [savingCollection, setSavingCollection]         = useState(false)
  const [collectionError, setCollectionError]           = useState('')

  // ── Category state ──
  const [categoryForm, setCategoryForm]         = useState(EMPTY_CATEGORY)
  const [categoryImageFile, setCategoryImageFile] = useState(null)
  const [editingCategoryId, setEditingCategoryId] = useState(null)
  const [savingCategory, setSavingCategory]       = useState(false)
  const [categoryError, setCategoryError]         = useState('')

  // ── Product state ──
  const [productForm, setProductForm]           = useState(EMPTY_PRODUCT)
  const [productImageFiles, setProductImageFiles] = useState([])
  const [editingProductId, setEditingProductId] = useState(null)
  const [savingProduct, setSavingProduct]       = useState(false)

  // ── Orders state ──
  const [orderFilter, setOrderFilter] = useState('all')

  // ── Upload helper ──
  const uploadImage = async (file, path) => {
    const storageRef = ref(storage, `${path}/${Date.now()}_${file.name}`)
    await uploadBytes(storageRef, file)
    return await getDownloadURL(storageRef)
  }

  // ── Collection handlers ──
  const handleSubmitCollection = async (e) => {
    e.preventDefault()
    setCollectionError('')
    setSavingCollection(true)
    try {
      let bannerImageUrl = collectionForm.bannerImageUrl || ''
      if (collectionBannerFile) bannerImageUrl = await uploadImage(collectionBannerFile, 'collections')
      const data = { name: collectionForm.name.trim(), active: collectionForm.active, isLaunch: collectionForm.isLaunch, bannerImageUrl }
      if (editingCollectionId) {
        await updateCollection(editingCollectionId, data)
        setEditingCollectionId(null)
      } else {
        await addCollection(data)
      }
      setCollectionForm(EMPTY_COLLECTION)
      setCollectionBannerFile(null)
    } catch (err) {
      setCollectionError(err.message)
    } finally {
      setSavingCollection(false)
    }
  }

  const handleEditCollection = (col) => {
    setCollectionForm({ name: col.name, active: col.active ?? true, isLaunch: col.isLaunch ?? false, bannerImageUrl: col.bannerImageUrl || '' })
    setEditingCollectionId(col.id)
    setCollectionBannerFile(null)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleDeleteCollection = async (id) => {
    if (confirm('Excluir esta coleção?')) {
      try { await deleteCollection(id) } catch (err) { alert(err.message) }
    }
  }

  // ── Category handlers ──
  const handleSubmitCategory = async (e) => {
    e.preventDefault()
    setCategoryError('')
    setSavingCategory(true)
    try {
      let imageUrl = categoryForm.imageUrl || ''
      if (categoryImageFile) imageUrl = await uploadImage(categoryImageFile, 'categories')
      const data = { name: categoryForm.name.trim().toUpperCase(), imageUrl }
      if (editingCategoryId) {
        await updateCategory(editingCategoryId, data)
        setEditingCategoryId(null)
      } else {
        await addCategory(data)
      }
      setCategoryForm(EMPTY_CATEGORY)
      setCategoryImageFile(null)
    } catch (err) {
      setCategoryError(err.message)
    } finally {
      setSavingCategory(false)
    }
  }

  const handleEditCategory = (cat) => {
    setCategoryForm({ name: cat.name, imageUrl: cat.imageUrl || '' })
    setEditingCategoryId(cat.id)
    setCategoryImageFile(null)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleDeleteCategory = async (id) => {
    if (confirm('Excluir esta categoria?')) {
      try { await deleteCategory(id) } catch (err) { alert(err.message) }
    }
  }

  // ── Product handlers ──
  const toggleColor = (color) => {
    const colors = productForm.colors || []
    setProductForm({ ...productForm, colors: colors.includes(color) ? colors.filter(c => c !== color) : [...colors, color] })
  }

  const toggleSize = (size) => {
    const sizes = productForm.sizes || []
    setProductForm({ ...productForm, sizes: sizes.includes(size) ? sizes.filter(s => s !== size) : [...sizes, size] })
  }

  const handleSubmitProduct = async (e) => {
    e.preventDefault()
    setSavingProduct(true)
    try {
      let images = productForm.images || []
      if (productImageFiles.length > 0) {
        images = await Promise.all(productImageFiles.map(f => uploadImage(f, 'products')))
      }
      const imageUrl = images[0] || productForm.imageUrl || ''
      const data = { ...productForm, price: parseFloat(productForm.price.replace(',', '.')), stock: parseInt(productForm.stock) || 0, images, imageUrl }
      if (editingProductId) {
        await updateProduct(editingProductId, data)
        setEditingProductId(null)
      } else {
        await addProduct(data)
      }
      setProductForm(EMPTY_PRODUCT)
      setProductImageFiles([])
    } catch (err) {
      alert('Erro ao salvar produto: ' + err.message)
    } finally {
      setSavingProduct(false)
    }
  }

  const handleEditProduct = (product) => {
    setProductForm({
      name: product.name,
      category: product.category,
      collection: product.collection || '',
      price: product.price?.toString().replace('.', ',') || '',
      description: product.description || '',
      stock: product.stock?.toString() || '',
      colors: product.colors || [],
      sizes: product.sizes || [],
      featured: product.featured || false,
      newArrival: product.newArrival || false,
      imageUrl: product.imageUrl || '',
      images: product.images || (product.imageUrl ? [product.imageUrl] : []),
    })
    setEditingProductId(product.id)
    setProductImageFiles([])
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleDeleteProduct = async (id) => {
    if (confirm('Excluir este produto?')) {
      try { await deleteProduct(id) } catch (err) { alert(err.message) }
    }
  }

  if (authLoading) return <div className="admin-loading">Verificando permissões...</div>
  if (!isAdmin)    return <div className="admin-loading">Acesso negado.</div>

  const activeCollections = collections.filter(c => c.active)

  return (
    <div className="admin-wrap">
      <div className="admin-header">
        <h1 className="admin-title">Painel de Administração</h1>
      </div>

      <div className="admin-tabs">
        {[
          { key: 'colecoes',   label: 'Coleções' },
          { key: 'categorias', label: 'Categorias' },
          { key: 'produtos',   label: `Produtos (${products.length})` },
          { key: 'pedidos',    label: `Pedidos (${orders.length})` },
        ].map(tab => (
          <button
            key={tab.key}
            className={`admin-tab${activeTab === tab.key ? ' admin-tab--active' : ''}`}
            onClick={() => setActiveTab(tab.key)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="admin-content">

        {/* ─────────── COLEÇÕES ─────────── */}
        {activeTab === 'colecoes' && (
          <div className="admin-section">
            <h2 className="admin-section-title">
              {editingCollectionId ? 'Editar Coleção' : 'Nova Coleção'}
            </h2>

            <form className="admin-form" onSubmit={handleSubmitCollection}>
              <div className="form-field">
                <label>Nome da Coleção *</label>
                <input
                  type="text"
                  placeholder="Ex: Verão 2025"
                  value={collectionForm.name}
                  onChange={e => setCollectionForm({ ...collectionForm, name: e.target.value })}
                  required
                />
              </div>

              <div className="form-field">
                <label>Banner da Coleção</label>
                <input type="file" accept="image/*" onChange={e => setCollectionBannerFile(e.target.files[0])} />
                {collectionBannerFile && <span className="form-file-name">📎 {collectionBannerFile.name}</span>}
                {editingCollectionId && collectionForm.bannerImageUrl && !collectionBannerFile && (
                  <img src={collectionForm.bannerImageUrl} alt="banner atual" className="form-preview" />
                )}
              </div>

              <div className="form-toggles">
                <label className="form-toggle">
                  <input type="checkbox" checked={collectionForm.active} onChange={e => setCollectionForm({ ...collectionForm, active: e.target.checked })} />
                  <span className="toggle-track" />
                  <span className="toggle-label">Coleção Ativa</span>
                </label>
                <label className="form-toggle">
                  <input type="checkbox" checked={collectionForm.isLaunch} onChange={e => setCollectionForm({ ...collectionForm, isLaunch: e.target.checked })} />
                  <span className="toggle-track" />
                  <span className="toggle-label">É Lançamento</span>
                </label>
              </div>

              {collectionError && <p className="form-error">{collectionError}</p>}

              <div className="form-actions">
                <button type="submit" className="btn btn--primary" disabled={savingCollection}>
                  {savingCollection ? 'Salvando...' : editingCollectionId ? 'Atualizar Coleção' : 'Adicionar Coleção'}
                </button>
                {editingCollectionId && (
                  <button type="button" className="btn btn--ghost" onClick={() => { setEditingCollectionId(null); setCollectionForm(EMPTY_COLLECTION); setCollectionBannerFile(null) }}>
                    Cancelar
                  </button>
                )}
              </div>
            </form>

            <h3 className="admin-list-title">Coleções Cadastradas ({collections.length})</h3>
            {loadingCollections ? <p className="admin-loading-text">Carregando...</p> : (
              <div className="admin-item-list">
                {collections.length === 0 && <p className="admin-empty">Nenhuma coleção cadastrada.</p>}
                {collections.map(col => (
                  <div key={col.id} className="admin-item">
                    {col.bannerImageUrl
                      ? <img src={col.bannerImageUrl} alt={col.name} className="admin-item-thumb" />
                      : <div className="admin-item-placeholder">🗂️</div>
                    }
                    <div className="admin-item-info">
                      <strong>{col.name}</strong>
                      <div className="badge-row">
                        <span className={`badge ${col.active ? 'badge--green' : 'badge--gray'}`}>{col.active ? 'Ativa' : 'Inativa'}</span>
                        {col.isLaunch && <span className="badge badge--blue">Lançamento</span>}
                      </div>
                    </div>
                    <div className="item-actions">
                      <button className="btn-icon" onClick={() => handleEditCollection(col)} title="Editar">✏️</button>
                      <button className="btn-icon btn-icon--danger" onClick={() => handleDeleteCollection(col.id)} title="Excluir">🗑️</button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ─────────── CATEGORIAS ─────────── */}
        {activeTab === 'categorias' && (
          <div className="admin-section">
            <h2 className="admin-section-title">
              {editingCategoryId ? 'Editar Categoria' : 'Nova Categoria'}
            </h2>

            <form className="admin-form" onSubmit={handleSubmitCategory}>
              <div className="form-field">
                <label>Nome da Categoria *</label>
                <input
                  type="text"
                  placeholder="Ex: Top, Legging, Short"
                  value={categoryForm.name}
                  onChange={e => setCategoryForm({ ...categoryForm, name: e.target.value })}
                  required
                />
              </div>

              <div className="form-field">
                <label>Foto da Categoria</label>
                <p className="form-hint">Aparecerá no site principal como referência visual da categoria.</p>
                <input type="file" accept="image/*" onChange={e => setCategoryImageFile(e.target.files[0])} />
                {categoryImageFile && <span className="form-file-name">📎 {categoryImageFile.name}</span>}
                {editingCategoryId && categoryForm.imageUrl && !categoryImageFile && (
                  <img src={categoryForm.imageUrl} alt="foto atual" className="form-preview" />
                )}
              </div>

              {categoryError && <p className="form-error">{categoryError}</p>}

              <div className="form-actions">
                <button type="submit" className="btn btn--primary" disabled={savingCategory}>
                  {savingCategory ? 'Salvando...' : editingCategoryId ? 'Atualizar Categoria' : 'Adicionar Categoria'}
                </button>
                {editingCategoryId && (
                  <button type="button" className="btn btn--ghost" onClick={() => { setEditingCategoryId(null); setCategoryForm(EMPTY_CATEGORY); setCategoryImageFile(null) }}>
                    Cancelar
                  </button>
                )}
              </div>
            </form>

            <h3 className="admin-list-title">Categorias Cadastradas ({categories.length})</h3>
            {loadingCategories ? <p className="admin-loading-text">Carregando...</p> : (
              <div className="admin-item-grid">
                {categories.length === 0 && <p className="admin-empty">Nenhuma categoria cadastrada.</p>}
                {categories.map(cat => (
                  <div key={cat.id} className="admin-cat-card">
                    {cat.imageUrl
                      ? <img src={cat.imageUrl} alt={cat.name} className="admin-cat-img" />
                      : <div className="admin-cat-placeholder">{cat.name[0]}</div>
                    }
                    <div className="admin-cat-footer">
                      <strong>{cat.name}</strong>
                      <div className="item-actions">
                        <button className="btn-icon" onClick={() => handleEditCategory(cat)} title="Editar">✏️</button>
                        <button className="btn-icon btn-icon--danger" onClick={() => handleDeleteCategory(cat.id)} title="Excluir">🗑️</button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ─────────── PRODUTOS ─────────── */}
        {activeTab === 'produtos' && (
          <div className="admin-section">
            <h2 className="admin-section-title">
              {editingProductId ? 'Editar Produto' : 'Novo Produto'}
            </h2>

            <form className="admin-form" onSubmit={handleSubmitProduct}>
              <div className="form-row">
                <div className="form-field">
                  <label>Nome do Produto *</label>
                  <input
                    type="text"
                    placeholder="Ex: Legging Compressão Pro"
                    value={productForm.name}
                    onChange={e => setProductForm({ ...productForm, name: e.target.value })}
                    required
                  />
                </div>
                <div className="form-field">
                  <label>Valor (R$) *</label>
                  <input
                    type="text"
                    placeholder="Ex: 179,90"
                    value={productForm.price}
                    onChange={e => setProductForm({ ...productForm, price: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-field">
                  <label>Coleção *</label>
                  <select value={productForm.collection} onChange={e => setProductForm({ ...productForm, collection: e.target.value })} required>
                    <option value="">Selecione uma coleção ativa</option>
                    {activeCollections.map(col => <option key={col.id} value={col.name}>{col.name}</option>)}
                  </select>
                </div>
                <div className="form-field">
                  <label>Categoria *</label>
                  <select value={productForm.category} onChange={e => setProductForm({ ...productForm, category: e.target.value })} required>
                    <option value="">Selecione uma categoria</option>
                    {categories.map(cat => <option key={cat.id} value={cat.name}>{cat.name}</option>)}
                  </select>
                </div>
              </div>

              <div className="form-field" style={{ maxWidth: 200 }}>
                <label>Quantidade em Estoque *</label>
                <input
                  type="number"
                  min="0"
                  placeholder="0"
                  value={productForm.stock}
                  onChange={e => setProductForm({ ...productForm, stock: e.target.value })}
                  required
                />
              </div>

              <div className="form-field">
                <label>Cores Disponíveis</label>
                <p className="form-hint">Selecione todas as cores disponíveis para este produto.</p>
                <div className="color-picker">
                  {PRESET_COLORS.map(color => (
                    <button
                      key={color.value}
                      type="button"
                      className={`color-swatch${productForm.colors?.includes(color.value) ? ' color-swatch--selected' : ''}`}
                      style={{ background: color.value, boxShadow: LIGHT_COLORS.includes(color.value) ? 'inset 0 0 0 1px #1a1a1a, 0 1px 3px rgba(0,0,0,0.15)' : '0 1px 3px rgba(0,0,0,0.25)' }}
                      onClick={() => toggleColor(color.value)}
                      title={color.label}
                    >
                      {productForm.colors?.includes(color.value) && (
                        <span className="color-check" style={{ color: LIGHT_COLORS.includes(color.value) ? '#333' : '#fff' }}>✓</span>
                      )}
                    </button>
                  ))}
                </div>
                {productForm.colors?.length > 0 && (
                  <div className="selected-colors">
                    {productForm.colors.map(c => (
                      <span key={c} className="color-tag">
                        <span className="color-dot" style={{ background: c }} />
                        {PRESET_COLORS.find(p => p.value === c)?.label || c}
                        <button type="button" onClick={() => toggleColor(c)} className="color-tag-remove">×</button>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="form-field">
                <label>Tamanhos Disponíveis</label>
                <p className="form-hint">Selecione os tamanhos vendidos para este produto.</p>
                <div className="size-picker">
                  {SIZE_OPTIONS.map(size => (
                    <button
                      key={size}
                      type="button"
                      className={`size-chip${productForm.sizes?.includes(size) ? ' size-chip--selected' : ''}`}
                      onClick={() => toggleSize(size)}
                    >
                      {size}
                    </button>
                  ))}
                </div>
                {productForm.sizes?.length > 0 && (
                  <div className="selected-sizes">
                    {productForm.sizes.map(size => (
                      <span key={size} className="size-tag">
                        {size}
                        <button type="button" onClick={() => toggleSize(size)} className="color-tag-remove">×</button>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="form-field">
                <label>Descrição</label>
                <textarea
                  placeholder="Descreva o produto, tecido, características..."
                  value={productForm.description}
                  onChange={e => setProductForm({ ...productForm, description: e.target.value })}
                  rows={3}
                />
              </div>

              <div className="form-field">
                <label>Foto do Produto</label>
                <input type="file" accept="image/*" multiple onChange={e => setProductImageFiles(Array.from(e.target.files))} />
                {productImageFiles.length > 0 && (
                  <div className="form-file-list">
                    {productImageFiles.map((f, i) => <span key={i} className="form-file-name">📎 {f.name}</span>)}
                  </div>
                )}
                {editingProductId && productImageFiles.length === 0 && productForm.images?.length > 0 && (
                  <div className="form-image-previews">
                    {productForm.images.map((url, i) => (
                      <img key={i} src={url} alt={`foto ${i + 1}`} className="form-preview" />
                    ))}
                  </div>
                )}
                {editingProductId && productImageFiles.length === 0 && !productForm.images?.length && productForm.imageUrl && (
                  <img src={productForm.imageUrl} alt="atual" className="form-preview" />
                )}
              </div>

              <div className="form-toggles">
                <label className="form-toggle">
                  <input type="checkbox" checked={productForm.featured} onChange={e => setProductForm({ ...productForm, featured: e.target.checked })} />
                  <span className="toggle-track" />
                  <span className="toggle-label">Produto em Destaque</span>
                </label>
                <label className="form-toggle">
                  <input type="checkbox" checked={productForm.newArrival} onChange={e => setProductForm({ ...productForm, newArrival: e.target.checked })} />
                  <span className="toggle-track" />
                  <span className="toggle-label">Lançamento</span>
                </label>
              </div>

              <div className="form-actions">
                <button type="submit" className="btn btn--primary" disabled={savingProduct}>
                  {savingProduct ? 'Salvando...' : editingProductId ? 'Atualizar Produto' : 'Adicionar Produto'}
                </button>
                {editingProductId && (
                  <button type="button" className="btn btn--ghost" onClick={() => { setEditingProductId(null); setProductForm(EMPTY_PRODUCT); setProductImageFiles([]) }}>
                    Cancelar
                  </button>
                )}
              </div>
            </form>

            <h3 className="admin-list-title">Produtos Cadastrados ({products.length})</h3>
            {loadingProducts ? <p className="admin-loading-text">Carregando...</p> : products.length === 0 ? (
              <p className="admin-empty">Nenhum produto cadastrado.</p>
            ) : (
              <div className="admin-item-list">
                {products.map(product => (
                  <div key={product.id} className="admin-item">
                    {product.imageUrl
                      ? <img src={product.imageUrl} alt={product.name} className="admin-item-thumb" />
                      : <div className="admin-item-placeholder">📦</div>
                    }
                    <div className="admin-item-info">
                      <strong>{product.name}</strong>
                      <span className="admin-item-meta">{product.category} · {product.collection}</span>
                      <span className="admin-item-meta">R$ {parseFloat(product.price || 0).toFixed(2).replace('.', ',')} · Estoque: {product.stock ?? '—'}</span>
                      {product.sizes?.length > 0 && <span className="admin-item-meta">Tamanhos: {product.sizes.join(' · ')}</span>}
                      {product.colors?.length > 0 && (
                        <div className="admin-color-dots">
                          {product.colors.map(c => <span key={c} className="admin-color-dot" style={{ background: c }} title={PRESET_COLORS.find(p => p.value === c)?.label || c} />)}
                        </div>
                      )}
                      <div className="badge-row">
                        {product.featured   && <span className="badge badge--blue">Destaque</span>}
                        {product.newArrival && <span className="badge badge--green">Lançamento</span>}
                      </div>
                    </div>
                    <div className="item-actions">
                      <button className="btn-icon" onClick={() => handleEditProduct(product)} title="Editar">✏️</button>
                      <button className="btn-icon btn-icon--danger" onClick={() => handleDeleteProduct(product.id)} title="Excluir">🗑️</button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ─────────── PEDIDOS ─────────── */}
        {activeTab === 'pedidos' && (
          <div className="admin-section">
            <h2 className="admin-section-title">Pedidos</h2>

            <div className="order-filters">
              {[
                { key: 'all',       label: 'Todos' },
                { key: 'paid',      label: 'Pagos' },
                { key: 'shipped',   label: 'Enviados' },
                { key: 'pending',   label: 'Pendentes' },
                { key: 'completed', label: 'Concluídos' },
                { key: 'failed',    label: 'Falhos' },
              ].map(f => (
                <button key={f.key} className={`filter-btn${orderFilter === f.key ? ' filter-btn--active' : ''}`} onClick={() => setOrderFilter(f.key)}>
                  {f.label}
                </button>
              ))}
            </div>

            {loadingOrders ? <p className="admin-loading-text">Carregando pedidos...</p> : (() => {
              const filtered = orderFilter === 'all' ? orders : orders.filter(o => o.status === orderFilter)
              if (filtered.length === 0) return <p className="admin-empty">Nenhum pedido encontrado.</p>
              return (
                <div className="order-list">
                  {filtered.map(order => {
                    const statusMeta = {
                      pending:   { label: 'Pendente',  cls: 'badge--orange' },
                      paid:      { label: 'Pago',      cls: 'badge--green'  },
                      shipped:   { label: 'Enviado',   cls: 'badge--blue'   },
                      completed: { label: 'Concluído', cls: 'badge--green'  },
                      failed:    { label: 'Falhou',    cls: 'badge--red'    },
                    }
                    const meta = statusMeta[order.status] || { label: order.status, cls: 'badge--gray' }
                    const date = order.createdAt?.toDate?.() ? order.createdAt.toDate().toLocaleString('pt-BR') : '—'
                    return (
                      <div key={order.id} className="order-card">
                        <div className="order-card-header">
                          <div>
                            <p className="order-id">Pedido #{order.id.slice(-6).toUpperCase()}</p>
                            <p className="order-date">{date}</p>
                          </div>
                          <span className={`badge ${meta.cls}`}>{meta.label}</span>
                        </div>
                        <div className="order-customer">
                          <p><strong>Cliente:</strong> {order.userName || '—'}</p>
                          <p><strong>Email:</strong> {order.userEmail || '—'}</p>
                          {order.phone   && <p><strong>Telefone:</strong> {order.phone}</p>}
                          {order.address && <p><strong>Endereço:</strong> {order.address}</p>}
                          {order.addressData?.city && order.addressData?.state && (
                            <p><strong>Cidade/UF:</strong> {order.addressData.city} - {order.addressData.state}</p>
                          )}
                          {order.addressData?.neighborhood && (
                            <p><strong>Bairro:</strong> {order.addressData.neighborhood}</p>
                          )}
                          {order.addressData?.zipCode && (
                            <p><strong>CEP:</strong> {order.addressData.zipCode}</p>
                          )}
                          {order.addressData?.referencePoint && (
                            <p><strong>Ponto de referência:</strong> {order.addressData.referencePoint}</p>
                          )}
                        </div>
                        <div className="order-items">
                          {order.items?.map((item, i) => (
                            <div key={i} className="order-item-row">
                              {item.imageUrl && <img src={item.imageUrl} alt={item.name} className="order-item-img" />}
                              <span className="order-item-name">{item.name} × {item.quantity}</span>
                              <span className="order-item-price">R$ {(item.price * item.quantity).toFixed(2).replace('.', ',')}</span>
                            </div>
                          ))}
                        </div>
                        <div className="order-card-footer">
                          <strong>Total: R$ {(order.total || 0).toFixed(2).replace('.', ',')}</strong>
                          <div className="item-actions">
                            {order.status === 'paid' && (
                              <button className="btn btn--sm btn--blue" onClick={() => updateOrderStatus(order.id, 'shipped')}>Marcar como Enviado</button>
                            )}
                            {order.status === 'shipped' && (
                              <button className="btn btn--sm btn--green" onClick={() => updateOrderStatus(order.id, 'completed')}>Marcar como Concluído</button>
                            )}
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )
            })()}
          </div>
        )}

      </div>
    </div>
  )
}

export default AdminPage
