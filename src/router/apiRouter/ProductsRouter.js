const express = require('express')
const Product = require('../../models/ProductModel.js')
const ProductManager = require('../../dao/ProductManager.js')

const newProductManager = new ProductManager()
const productsRouter = express.Router()

const createPaginationLink = (req, page, limit, sort, query) => {
  if (!page) return null

  const baseUrl = `${req.protocol}://${req.get('host')}${req.baseUrl}`

  const params = new URLSearchParams()

  params.append('page', page)
  params.append('limit', limit)

  if (sort) params.append('sort', sort)
  if (query) params.append('query', query)

  return `${baseUrl}?${params.toString()}`
}

productsRouter.get('/', async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 10
    const page = parseInt(req.query.page) || 1
    const sort = req.query.sort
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

      prevLink: result.hasPrevPage
        ? createPaginationLink(req, result.prevPage, limit, sort, query)
        : null,

      nextLink: result.hasNextPage
        ? createPaginationLink(req, result.nextPage, limit, sort, query)
        : null
    }

    res.json(response)
  } catch (error) {
    console.error('Error al obtener productos:', error)
    return res.status(500).json({
      status: 'error',
      payload: 'Error interno del servidor.',
      error: error.message
    })
  }
})

productsRouter.post('/', async (req, res) => {
  const productData = req.body
  const products = await newProductManager.getAll()

  // const schema = {
  //   title: { type: 'string', required: true },
  //   description: { type: 'string', required: true },
  //   code: { type: 'string', required: true },
  //   price: { type: 'number', required: true },
  //   status: { type: 'boolean', required: true },
  //   stock: { type: 'number', required: true },
  //   category: { type: 'string', required: true },
  //   thumbnail: { type: 'string', required: true }
  // }

  try {
    // for (const field in schema) {
    //   const { type, required } = schema[field]
    //   const value = productData[field]

    //   if (required && value === undefined)
    //     throw new Error(`El campo '${field}' es obligatorio.`)

    //   let isValidField = true

    //   if (type === 'array') {
    //     isValidField = Array.isArray(value)
    //   } else if (typeof value !== type) {
    //     isValidField = false
    //   }

    //   if (isValidField === false)
    //     throw new Error(`El campo '${field}' debe ser de tipo ${type}.`)
    // }

    // const codeExists = products.find((p) => p.code === productData.code)

    // if (codeExists) throw new Error('Code already in use, try another one')

    const newProduct = await newProductManager.addProducts(productData)

    const updatedProducts = await newProductManager.getAll()

    req.io.emit('productsUpdate', updatedProducts)

    res.status(201).json({
      message: 'Producto agregado exitosamente.',
      data: newProduct
    })
  } catch (error) {
    res.status(400).json({ status: 'error', message: error.message })
  }
})

productsRouter.get('/:id', async (req, res) => {
  const { id } = req.params
  const foundProduct = await newProductManager.getProductById(id)
  if (foundProduct) {
    res
      .status(200)
      .json({ message: 'Producto encontrado con exito', data: foundProduct })
  } else {
    res.status(404).json({ message: 'Producto no encontrado' })
  }
})

productsRouter.delete('/:id', async (req, res) => {
  const { id } = req.params
  const productToDelete = await newProductManager.deleteProduct(id)
  if (productToDelete) {
    const updatedProducts = await newProductManager.getAll()

    req.io.emit('productsUpdate', updatedProducts)

    res.status(200).json({ message: 'Producto eliminado con exito' })
  } else {
    res.status(404).json({
      message: 'El producto no pudo ser eliminado ya que no lo encontramos'
    })
  }
})

productsRouter.put('/:id', async (req, res) => {
  const { id } = req.params

  const updateData = req.body

  try {
    const productToUpdate = await newProductManager.updateProductById(
      id,
      updateData,
      {
        new: true
      }
    )
    if (!productToUpdate)
      return res.status(404).json({ message: 'Product not found' })

    const updatedProducts = await newProductManager.getAll()
    req.io.emit('productsUpdate', updatedProducts)

    res.status(200).json({ data: productToUpdate })
  } catch (error) {
    console.error(error)
    res.status(400).json({
      error: 'Error al actualizar el producto',
      message: error
    })
  }
})

module.exports = productsRouter
