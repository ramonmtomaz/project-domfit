const mercadoPagoPublicKey = import.meta.env.VITE_MP_PUBLIC_KEY ?? ''
const apiUrl = import.meta.env.VITE_API_URL ?? ''

const isMercadoPagoConfigured = Boolean(mercadoPagoPublicKey && apiUrl)

async function createCheckoutPreference(items, orderId) {
  if (!isMercadoPagoConfigured) {
    throw new Error('Mercado Pago não configurado. Defina VITE_MP_PUBLIC_KEY e VITE_API_URL.')
  }

  const response = await fetch(`${apiUrl}/createPreference`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ items, orderId }),
  })

  if (!response.ok) {
    throw new Error('Não foi possível criar preferência de pagamento.')
  }

  return response.json()
}

export { createCheckoutPreference, isMercadoPagoConfigured, mercadoPagoPublicKey }
