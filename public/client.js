const socket = io()
const createProductForm = document.getElementById('createProductForm')
const productsList = document.getElementById('productsList')
const inputTitle = document.getElementById('title')
const inputDescription = document.getElementById('description')
const inputCode = document.getElementById('code')
const inputPrice = document.getElementById('price')
const inputStock = document.getElementById('stock')
const inputCategory = document.getElementById('category')
// const inputStatus = document.querySelector('status')
// const inputThumbnail = document.getElementById('thumbnail')

createProductForm.addEventListener('submit', async (e) => {
  e.preventDefault()

  const newProduct = {
    title: inputTitle.value,
    description: inputDescription.value,
    code: inputCode.value,
    price: inputPrice.value,
    stock: inputStock.value,
    inputCategory: inputCategory.value
    // status: inputStatus.value
    // thumbnail: inputThumbnail.value
  }

  try {
    const req = await fetch('/api/products', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(newProduct)
    })

    if (req.ok) {
      console.log('Producto agregado exitosamente')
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
        console.log('Producto eliminado exitosamente')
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
    const productItem = `
    <li style='margin: 10px;' >
        <strong>${product.title}</strong> 
        <p style='display: inline; margin-left: 10px'> $${product.price} </p>
         <p>${product._id}</p>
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
