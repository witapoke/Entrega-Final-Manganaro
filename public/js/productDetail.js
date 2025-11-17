const cartID = '69194a3af4d23f7c80e3cc1a'

function showCustomAlert(message) {
  const modal = document.createElement('div')
  modal.className = 'custom-alert-overlay'
  modal.innerHTML = `
            <style>
                .custom-alert-overlay {
                    position: fixed;
                    top: 0;
                    left: 0;
                    width: 100%;
                    height: 100%;
                    background: rgba(0, 0, 0, 0.5);
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    z-index: 1001;
                }
                .custom-alert-content {
                    background: white;
                    padding: 30px;
                    border-radius: 10px;
                    box-shadow: 0 5px 15px rgba(0, 0, 0, 0.3);
                    max-width: 300px;
                    text-align: center;
                }
                .custom-alert-content p {
                    margin-bottom: 20px;
                    font-size: 1rem;
                }
                .close-btn {
                    padding: 8px 16px;
                    background-color: #3b82f6;
                    color: white;
                    border: none;
                    border-radius: 5px;
                    cursor: pointer;
                }
            </style>
            <div class="custom-alert-content">
                <p>${message}</p>
                <button class="close-btn">Aceptar</button>
            </div>
        `

  document.body.appendChild(modal)

  modal.querySelector('.close-btn').onclick = () => {
    document.body.removeChild(modal)
  }
}

async function addToCartDetail(productId) {
  try {
    const response = await fetch(`/api/carts/${cartID}/product/${productId}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    })

    const data = await response.json()

    if (response.ok) {
      showCustomAlert(`✅ Producto ${productId} agregado al carrito ${cartID}.`)
    } else {
      showCustomAlert(
        `❌ Error: ${data.message || 'No se pudo agregar al carrito.'}`
      )
    }
  } catch (error) {
    showCustomAlert('Error al conectar con el servidor.')
    console.error(error)
  }
}
