const socket = io()
const cartProductsList = document.getElementById('products-list')

const cartID = '69194a3af4d23f7c80e3cc1a'

function showCustomConfirmation(message, onConfirm) {
  const modal = document.createElement('div')
  modal.className = 'custom-modal-overlay'
  modal.innerHTML = `
            <style>
                .custom-modal-overlay {
                    position: fixed;
                    top: 0;
                    left: 0;
                    width: 100%;
                    height: 100%;
                    background: rgba(0, 0, 0, 0.5);
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    z-index: 1000;
                }
                .custom-modal-content {
                    background: white;
                    padding: 30px;
                    border-radius: 10px;
                    box-shadow: 0 5px 15px rgba(0, 0, 0, 0.3);
                    max-width: 400px;
                    text-align: center;
                }
                .custom-modal-content p {
                    margin-bottom: 20px;
                    font-size: 1.1rem;
                }
                .custom-modal-buttons button {
                    padding: 10px 20px;
                    border: none;
                    border-radius: 5px;
                    cursor: pointer;
                    margin: 0 10px;
                    font-weight: 600;
                    transition: background-color 0.2s;
                }
                .confirm-btn {
                    background-color: #dc2626; /* red-600 */
                    color: white;
                }
                .confirm-btn:hover {
                    background-color: #b91c1c; /* red-700 */
                }
                .cancel-btn {
                    background-color: #e5e7eb; /* gray-200 */
                    color: #1f2937;
                }
                .cancel-btn:hover {
                    background-color: #d1d5db; /* gray-300 */
                }
            </style>
            <div class="custom-modal-content">
                <p>${message}</p>
                <div class="custom-modal-buttons">
                    <button class="confirm-btn">Confirmar</button>
                    <button class="cancel-btn">Cancelar</button>
                </div>
            </div>
        `

  document.body.appendChild(modal)

  modal.querySelector('.confirm-btn').onclick = () => {
    onConfirm(true)
    document.body.removeChild(modal)
  }

  modal.querySelector('.cancel-btn').onclick = () => {
    onConfirm(false)
    document.body.removeChild(modal)
  }
}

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

async function deleteProduct(cartId, productId) {
  showCustomConfirmation(
    '¿Estás seguro de que quieres eliminar este producto del carrito?',
    async (confirmed) => {
      if (!confirmed) return

      try {
        const response = await fetch(
          `/api/carts/${cartId}/product/${productId}`,
          {
            method: 'DELETE'
          }
        )

        const data = await response.json()

        if (response.ok) {
          showCustomAlert('Producto eliminado con éxito.')
        } else {
          showCustomAlert(
            `❌ Error: ${data.message || 'No se pudo eliminar el producto.'}`
          )
        }
      } catch (error) {
        showCustomAlert('Error al conectar con el servidor.')
        console.error(error)
      }
    }
  )
}

async function deleteAllProducts(cartId) {
  showCustomConfirmation(
    '¿Estás seguro de que quieres VACÍAR COMPLETAMENTE el carrito?',
    async (confirmed) => {
      if (!confirmed) return

      try {
        const response = await fetch(`/api/carts/${cartId}`, {
          method: 'DELETE'
        })

        const data = await response.json()

        if (response.ok) {
          showCustomAlert('Carrito vaciado con éxito')
        } else {
          showCustomAlert(
            `❌ Error: ${data.message || 'No se pudo vaciar el carrito.'}`
          )
        }
      } catch (error) {
        showCustomAlert('Error al conectar con el servidor.')
        console.error(error)
      }
    }
  )
}

socket.on('cartUpdate', (updatedCart) => {
  cartProductsList.innerHTML = ''

  updatedCart.forEach((cart) => {
    cart.products.forEach((product) => {
      const productItem = `<div class="product-item-card">
                <div class="product-details">
                    <h2>${product.productInfo.title}</h2>
                    <p class="product-meta">Categoría: ${
                      product.productInfo.category
                    } | Precio: $${product.productInfo.price}</p>
                    <p class="product-total">Total por artículo: $${
                      product.productInfo.price * product.quantity
                    }</p>
                </div>
                
                <div class="product-actions">
                    <span class="product-quantity">Cantidad: ${
                      product.quantity
                    }</span>
                    <button onclick="deleteProduct('${cartID}', '${
        product.productInfo._id
      }')" 
                            class="delete-product-btn">
                        Eliminar Uno
                    </button>
                </div>
            </div>`
      cartProductsList.insertAdjacentHTML('beforeend', productItem)
    })
  })
})
