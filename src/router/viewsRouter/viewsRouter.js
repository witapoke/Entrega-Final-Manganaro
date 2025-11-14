const express = require('express')
const Product = require('../../models/ProductModel.js')
const Cart = require('../../models/CartModel.js')
const ProductManager = require('../../dao/ProductManager.js')
const CartManager = require('../../dao/CartManager.js')

const viewsRouter = express.Router()
const newProductManager = new ProductManager()
const newCartManager = new CartManager()

const createPaginationLink = (req, page, limit, sort, query) => {
  if (!page) return console.log('no hya page nigger')

  const fullPath = `${req.baseUrl}${req.path}`
  const baseUrl = `${req.protocol}://${req.get('host')}${fullPath}`

  const params = new URLSearchParams()

  params.append('page', page)
  params.append('limit', limit)

  if (sort) params.append('sort', sort)
  if (query) params.append('query', query)

  return `${baseUrl}?${params.toString()}`
}

viewsRouter.get('/realtimeproducts', async (req, res) => {
  const products = await newProductManager.getAll()
  res.render('realtimeProducts', { products })
})

viewsRouter.get('/products', async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 10
    const page = parseInt(req.query.page) || 1
    const sort = req.query.sort || 'asc'
    const query = req.query.query

    const filter = {}

    if (query) {
      const lowerQuery = query.toLowerCase()

      if (lowerQuery === 'available' || lowerQuery === 'true') {
        filter.stock = { $gt: 0 }
      } else if (lowerQuery === 'unavailable' || lowerQuery === 'false') {
        filter.stock = { $lte: 0 }
      } else {
        filter.category = query
      }
    }

    const sortOptions = {}

    if (sort === 'asc') {
      sortOptions.price = 1
    } else if (sort === 'desc') {
      sortOptions.price = -1
    }

    const options = {
      limit: limit,
      page: page,
      sort: sortOptions,
      customLabels: {
        docs: 'payload',
        totalPages: 'totalPages',
        prevPage: 'prevPage',
        nextPage: 'nextPage',
        page: 'page',
        hasPrevPage: 'hasPrevPage',
        hasNextPage: 'hasNextPage'
      },
      lean: true
    }

    const result = await newProductManager.getPaginatedProducts(filter, options)

    const response = {
      status: 'success',
      payload: result.payload,
      totalPages: result.totalPages,
      prevPage: result.prevPage,
      nextPage: result.nextPage,
      page: result.page,
      hasPrevPage: result.hasPrevPage,
      hasNextPage: result.hasNextPage,
      currentLimit: limit,
      currentSort: sort,
      currentQuery: query,

      prevLink: result.hasPrevPage
        ? createPaginationLink(req, result.prevPage, limit, sort, query)
        : null,

      nextLink: result.hasNextPage
        ? createPaginationLink(req, result.nextPage, limit, sort, query)
        : null
    }

    res.render('products', response)
  } catch (error) {
    console.error('Error al obtener productos:', error)
    return res.status(500).json({
      status: 'error',
      payload: 'Error interno del servidor.',
      error: error.message
    })
  }
})

viewsRouter.get('/products/:id', async (req, res) => {
  const { id } = req.params
  try {
    const product = await newProductManager.getProductById(id)
    if (!product) {
      return res
        .status(404)
        .render('error', { message: 'Producto no encontrado' })
    }
    res.render('productDetail', { product: product })
  } catch (error) {
    res.status(500).render('error', { message: error.message })
  }
})

viewsRouter.get('/carts/:id', async (req, res) => {
  const { id } = req.params

  try {
    const cart = await newCartManager.getCartById(id)
    if (!cart) {
      return res
        .status(404)
        .render('error', { message: 'Carrito no encontrado' })
    }

    res.render('cartDetail', {
      title: `Carrito ID: ${cart._id}`,
      cartId: cart._id,
      products: cart.products
    })
  } catch (error) {
    res.status(500).render('error', { message: error.message })
  }
})

// viewsRouter.get('/', (req, res) => {
//   res.redirect('/views/products')
// })

module.exports = viewsRouter
