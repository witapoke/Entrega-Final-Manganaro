const express = require('express')
const Product = require('../../models/ProductModel.js')
const ProductManager = require('../../dao/ProductManager.js')
const multer = require('multer')
const path = require('path')
const fs = require('fs')

const newProductManager = new ProductManager()
const productsRouter = express.Router()

const storageConfig = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.resolve('public/uploads'))
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname))
  }
})

const upload = multer({ storage: storageConfig })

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
    console.error(error)
    return res.status(500).json({
      message: 'Error del servidor al obtener los productos',
      details: error.message
    })
  }
})

productsRouter.post('/', upload.single('thumbnail'), async (req, res) => {
  const productData = req.body
  const imageFile = req.file
  const products = await newProductManager.getAll()

  const cleanFile = () => {
    if (imageFile) {
      try {
        fs.unlinkSync(imageFile.path)
      } catch (error) {
        console.error(error)
      }
    }
  }

  try {
    if (
      !productData.title ||
      !productData.description ||
      !productData.code ||
      !productData.price ||
      !productData.stock ||
      !productData.category
    ) {
      cleanFile()
      return res
        .status(400)
        .json({ status: 'error', message: 'Faltan campos obligatorios.' })
    }

    if (!imageFile) {
      return res.status(400).json({
        message: 'El campo "thumbnail" (imagen) es obligatorio.'
      })
    }

    const newProduct = {
      title: productData.title,
      description: productData.description,
      code: Number(productData.code),
      price: Number(productData.price),
      stock: Number(productData.stock),
      category: productData.category,
      thumbnails: [`/uploads/${imageFile.filename}`]
    }

    const products = await newProductManager.getAll()
    const codeExists = products.find((p) => p.code === newProduct.code)
    if (codeExists) {
      cleanFile()
      return res.status(400).json({
        message: 'El código ya está en uso, prueba con otro'
      })
    }

    const savedProduct = await newProductManager.addProducts(newProduct)

    const updatedProducts = await newProductManager.getAll()
    req.io.emit('productsUpdate', updatedProducts)

    res.status(201).json({
      message: 'Producto agregado exitosamente.',
      data: savedProduct
    })
  } catch (error) {
    cleanFile()
    console.error(error)
    res.status(500).json({
      message: 'Error del servidor al crear el producto'
    })
  }
})

productsRouter.get('/:pid', async (req, res) => {
  const { pid } = req.params
  try {
    const foundProduct = await newProductManager.getProductById(pid)
    if (!foundProduct)
      res.status(404).json({ message: 'Producto no encontrado' })

    res.json(foundProduct)
  } catch (error) {
    console.error(error)
    res.status(400).json({
      message: 'Error del servidor al obtener el producto requerido',
      details: error.message
    })
  }
})

productsRouter.delete('/:pid', async (req, res) => {
  const { pid } = req.params

  try {
    const productToDelete = await newProductManager.deleteProduct(pid)
    if (!productToDelete)
      return res.status(404).json({ message: 'Producto no encontrado' })

    const updatedProducts = await newProductManager.getAll()

    req.io.emit('productsUpdate', updatedProducts)

    res.status(200).json({ message: 'Producto eliminado con exito' })
  } catch (error) {
    console.error(error)
    res.status(400).json({
      message: 'Error del servidor al obtener el producto requerido',
      details: error.message
    })
  }
})

productsRouter.put('/:pid', async (req, res) => {
  const { pid } = req.params

  const updateData = req.body

  try {
    const productToUpdate = await newProductManager.updateProductById(
      pid,
      updateData,
      {
        new: true
      }
    )
    if (!productToUpdate)
      return res.status(404).json({ message: 'Producto no encontrado' })

    const updatedProducts = await newProductManager.getAll()
    req.io.emit('productsUpdate', updatedProducts)

    res.status(200).json({ data: productToUpdate })
  } catch (error) {
    console.error(error)
    res.status(500).json({
      error: 'Error al actualizar el producto',
      message: error
    })
  }
})

module.exports = productsRouter
