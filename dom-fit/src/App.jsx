import { NavLink, Navigate, Route, Routes, useNavigate } from 'react-router-dom'
import { useState, useEffect } from 'react'
import HomePage from './pages/HomePage.jsx'
import CategoriesPage from './pages/CategoriesPage.jsx'
import CollectionsPage from './pages/CollectionsPage.jsx'
import NewArrivalsPage from './pages/NewArrivalsPage.jsx'
import AdminPage from './pages/AdminPage.jsx'
import AccountPage from './pages/AccountPage.jsx'
import AuthPage from './pages/AuthPage.jsx'
import SuccessPage from './pages/SuccessPage.jsx'
import FailurePage from './pages/FailurePage.jsx'
import PendingPage from './pages/PendingPage.jsx'
import ProductPage from './pages/ProductPage.jsx'
import { getColorLabel } from './lib/productOptions'
import { useAuth } from './contexts/AuthContext'
import { useCart } from './contexts/CartContext'
import { usePayment } from './hooks/usePayment'
import { useOrders } from './hooks/useOrders'
import { db } from './lib/firebase'
import { doc, getDoc } from 'firebase/firestore'

function App() {
  const SHIPPING_FEE = 15
  const { user, loading, logout, isAdmin } = useAuth()
  const { cart, getItemCount, removeFromCart, updateQuantity, getTotal, clearCart } = useCart()
  const { createPayment, loading: paymentLoading, error: paymentError } = usePayment()
  const { createOrder } = useOrders()
  const [cartOpen, setCartOpen] = useState(false)
  const [navOpen, setNavOpen] = useState(false)
  const [checkoutError, setCheckoutError] = useState('')
  const navigate = useNavigate()
  const navItems = [
    { to: '/', label: 'Início' },
    { to: '/categorias', label: 'Categorias' },
    { to: '/colecoes', label: 'Coleções' },
    { to: '/lancamentos', label: 'Lançamentos' },
  ]

  const requiredAddressFields = [
    { key: 'address', label: 'endereço' },
    { key: 'addressNumber', label: 'número' },
    { key: 'addressComplement', label: 'complemento' },
    { key: 'neighborhood', label: 'bairro' },
    { key: 'city', label: 'cidade' },
    { key: 'state', label: 'estado' },
    { key: 'zipCode', label: 'CEP' },
    { key: 'referencePoint', label: 'ponto de referência' },
  ]

  const handleCheckout = async () => {
    setCheckoutError('')
    if (!user) {
      alert('Faça login para finalizar a compra.')
      setCartOpen(false)
      navigate('/auth')
      return
    }
    if (cart.length === 0) return

    try {
      // Validate profile (phone + full address required)
      const userDoc = await getDoc(doc(db, 'users', user.uid))
      const userData = userDoc.exists() ? userDoc.data() : {}

      if (!userData.phone || !userData.phone.trim()) {
        setCheckoutError('Cadastre seu telefone antes de finalizar a compra.')
        setCartOpen(false)
        navigate('/conta')
        return
      }
      const missingAddressField = requiredAddressFields.find(
        field => !userData[field.key] || !String(userData[field.key]).trim()
      )
      if (missingAddressField) {
        setCheckoutError(`Cadastre ${missingAddressField.label} antes de finalizar a compra.`)
        setCartOpen(false)
        navigate('/conta')
        return
      }

      const formattedAddress = [
        `${userData.address}, ${userData.addressNumber}`,
        userData.addressComplement,
        userData.neighborhood,
        `${userData.city} - ${userData.state}`,
        `CEP: ${userData.zipCode}`,
        `Ponto de referência: ${userData.referencePoint}`,
      ].filter(Boolean).join(' · ')

      // Create order in Firestore
      const subtotal = getTotal()
      const shipping = SHIPPING_FEE
      const total = subtotal + shipping
      const orderId = await createOrder({
        items: cart,
        subtotal,
        shipping,
        total,
        phone: userData.phone,
        address: formattedAddress,
        addressData: {
          address: userData.address,
          addressNumber: userData.addressNumber,
          addressComplement: userData.addressComplement,
          neighborhood: userData.neighborhood,
          city: userData.city,
          state: userData.state,
          zipCode: userData.zipCode,
          referencePoint: userData.referencePoint,
        },
        userName: userData.name || user.displayName || '',
        userEmail: user.email,
      })

      // Create MP payment with orderId
      await createPayment(cart, orderId, shipping)
    } catch (err) {
      console.error('Checkout error:', err)
      setCheckoutError(err.message || 'Erro ao processar pedido.')
    }
  }

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <p style={{ fontSize: '1.1rem', color: '#666' }}>Carregando...</p>
      </div>
    )
  }

  return (
    <div className="page-wrap">
      <header className="top-header">
        <div className="brand-wrap">
          <img
            src="/logos/logo-domfit-claro.jpeg"
            alt="DOM FIT"
            className="brand-logo"
            onClick={() => { navigate('/'); setNavOpen(false) }}
          />
        </div>

        <div className="header-actions">
          <button
            className="header-link header-link--accent"
            type="button"
            onClick={() => setCartOpen(true)}
            style={{ position: 'relative' }}
          >
            Carrinho
            {getItemCount() > 0 && (
              <span style={{
                position: 'absolute', top: -6, right: -8,
                background: 'var(--accent)', color: '#fff',
                borderRadius: '50%', fontSize: 10, fontWeight: 700,
                width: 18, height: 18, display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>{getItemCount()}</span>
            )}
          </button>
          {user ? (
            <>
              {isAdmin && <button className="header-link" type="button" onClick={() => { navigate('/admin'); setNavOpen(false) }}>Admin</button>}
              <button className="header-link" type="button" onClick={() => { navigate('/conta'); setNavOpen(false) }}>Conta</button>
              <button className="header-link" type="button" onClick={logout}>Sair</button>
            </>
          ) : (
            <button className="header-link" type="button" onClick={() => { navigate('/auth'); setNavOpen(false) }}>Entrar</button>
          )}
          <button
            className={`nav-toggle${navOpen ? ' is-open' : ''}`}
            type="button"
            onClick={() => setNavOpen(o => !o)}
            aria-label="Menu"
          >
            <span /><span /><span />
          </button>
        </div>
      </header>

      <nav className={`main-nav${navOpen ? ' is-open' : ''}`}>
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) => `nav-link${isActive ? ' is-active' : ''}`}
            end={item.to === '/'}
            onClick={() => setNavOpen(false)}
          >
            {item.label}
          </NavLink>
        ))}
      </nav>

      <div className="site-shell">

      {/* Cart panel */}
      {cartOpen && (
        <div className="cart-overlay">
          <div className="cart-backdrop" onClick={() => setCartOpen(false)} />
          <div className="cart-panel">
            <div className="cart-header">
              <h2>Carrinho ({getItemCount()})</h2>
              <button className="cart-close-btn" onClick={() => setCartOpen(false)}>×</button>
            </div>
            {cart.length === 0 ? (
              <p style={{ color: '#888', textAlign: 'center', marginTop: 40 }}>Seu carrinho está vazio.</p>
            ) : (
              <>
                {cart.map(item => (
                  <div className="cart-item" key={item.cartItemId || item.id}>
                    {item.imageUrl && <img src={item.imageUrl} alt={item.name} />}
                    <div style={{ flex: 1 }}>
                      <p style={{ margin: '0 0 4px', fontWeight: 600, fontSize: 14 }}>{item.name}</p>
                      {item.selectedColor && <p style={{ margin: '0 0 6px', fontSize: 12, color: '#666' }}>Cor: {getColorLabel(item.selectedColor)}</p>}
                      {item.selectedSize && <p style={{ margin: '0 0 6px', fontSize: 12, color: '#666' }}>Tamanho: {item.selectedSize}</p>}
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, margin: '6px 0' }}>
                        <button
                          onClick={() => updateQuantity(item.cartItemId || item.id, item.quantity - 1)}
                          style={{ width: 26, height: 26, border: '1px solid #ccc', borderRadius: 4, background: '#fff', cursor: 'pointer', fontSize: 14, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                        >−</button>
                        <span style={{ fontSize: 14, fontWeight: 600, minWidth: 20, textAlign: 'center' }}>{item.quantity}</span>
                        <button
                          onClick={() => updateQuantity(item.cartItemId || item.id, item.quantity + 1)}
                          style={{ width: 26, height: 26, border: '1px solid #ccc', borderRadius: 4, background: '#fff', cursor: 'pointer', fontSize: 14, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                        >+</button>
                      </div>
                      <p style={{ margin: 0, fontSize: 13, fontWeight: 600 }}>
                        R$ {(parseFloat(item.price) * item.quantity).toFixed(2).replace('.', ',')}
                      </p>
                    </div>
                    <button className="cart-item-remove" onClick={() => removeFromCart(item.cartItemId || item.id)}>×</button>
                  </div>
                ))}
                <div className="cart-total">
                  <p style={{ margin: '0 0 6px', fontSize: 14, color: '#666' }}>
                    Subtotal: R$ {getTotal().toFixed(2).replace('.', ',')}
                  </p>
                  <p style={{ margin: '0 0 10px', fontSize: 14, color: '#666' }}>
                    Frete: R$ {SHIPPING_FEE.toFixed(2).replace('.', ',')}
                  </p>
                  <strong style={{ fontSize: '1.1rem' }}>
                    Total: R$ {(getTotal() + SHIPPING_FEE).toFixed(2).replace('.', ',')}
                  </strong>
                  <button
                    className="checkout-btn"
                    onClick={handleCheckout}
                    disabled={paymentLoading || cart.length === 0}
                  >
                    {paymentLoading ? 'Processando...' : 'Finalizar Compra'}
                  </button>
                  {paymentError && <p style={{ color: 'red', marginTop: 8, fontSize: 13 }}>{paymentError}</p>}
                  {checkoutError && <p style={{ color: 'red', marginTop: 8, fontSize: 13 }}>{checkoutError}</p>}
                </div>
              </>
            )}
          </div>
        </div>
      )}

      <main>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/categorias" element={<CategoriesPage />} />
          <Route path="/colecoes" element={<CollectionsPage />} />
          <Route path="/lancamentos" element={<NewArrivalsPage />} />
          <Route path="/produto/:id" element={<ProductPage />} />
          <Route path="/auth" element={<AuthPage />} />
          <Route path="/conta" element={user ? <AccountPage /> : <Navigate to="/auth" replace />} />
          <Route path="/admin" element={user && isAdmin ? <AdminPage /> : <Navigate to="/" replace />} />
          <Route path="/success" element={<SuccessPage />} />
          <Route path="/failure" element={<FailurePage />} />
          <Route path="/pending" element={<PendingPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      </div>

      <footer className="site-footer">
        <div className="footer-grid">
          <div className="footer-brand">
            <img src="/logos/logo-domfit-claro.jpeg" alt="DOM FIT" className="footer-logo" />
            <p>Roupas premium para treino e lifestyle. Performance com elegância.</p>
          </div>
          <div className="footer-col">
            <span className="footer-heading">Navegação</span>
            <a href="/">Início</a>
            <a href="/categorias">Categorias</a>
            <a href="/colecoes">Coleções</a>
            <a href="/lancamentos">Lançamentos</a>
          </div>
          <div className="footer-col">
            <span className="footer-heading">Conta</span>
            <a href="/auth">Entrar / Cadastrar</a>
            <a href="/conta">Minha Conta</a>
            <a href="/conta">Meus Pedidos</a>
          </div>
        </div>
        <div className="footer-bottom">
          <p>© 2026 DOM FIT. Todos os direitos reservados.</p>
          <span>Corpo em movimento. Agora.</span>
        </div>
      </footer>
    </div>
  )
}

export default App
