const socket = io()
const createProductForm = document.getElementById('createProductForm')
const productsList = document.getElementById('productsList')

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

createProductForm.addEventListener('submit', async (e) => {
  e.preventDefault()

  const formData = new FormData(createProductForm)

  try {
    const req = await fetch('/api/products', {
      method: 'POST',
      body: formData
    })

    if (req.ok) {
      showCustomAlert('Producto agregado exitosamente')
      createProductForm.reset()
    } else {
      console.error('Error al agregar el producto')
    }
  } catch (error) {
    console.error(error)
  }
})

productsList.addEventListener('click', async (e) => {
  if (e.target.tagName === 'BUTTON' && e.target.closest('.deleteForm')) {
    e.preventDefault()

    const form = e.target.closest('.deleteForm')
    const productId = form.getAttribute('productId')

    try {
      const req = await fetch(`/api/products/${productId}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json'
        }
      })
      if (req.ok) {
        showCustomAlert('Producto eliminado exitosamente')
      } else {
        console.error('Error al eliminar el producto')
      }
    } catch (error) {
      console.error(error)
    }
  }
})

socket.on('productsUpdate', (updatedProducts) => {
  productsList.innerHTML = ''

  updatedProducts.forEach((product) => {
    const thumbnailHtml =
      product.thumbnails && product.thumbnails.length > 0
        ? `<img src="${product.thumbnails[0]}" alt="${product.title}" style="max-width: 100px; max-height: 100px; margin-top: 5px; display: block;">`
        : ''

    const productItem = `
    <li style='margin: 10px;' >
        <strong>${product.title}</strong> 
        <p style='display: inline; margin-left: 10px'> $${product.price} </p>
         <p>${product._id}</p>
         ${thumbnailHtml}
         <hr/>
        <form style='display: inline;' class="deleteForm" productId="${product._id}">
          <button
            style='color: red; margin-left: 10px;'>
            Eliminar
          </button>
        </form>
      </li>`
    productsList.insertAdjacentHTML('beforeend', productItem)
  })
})
