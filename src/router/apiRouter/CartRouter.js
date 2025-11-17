const express = require('express')
const Cart = require('../../models/CartModel.js')
const CartManager = require('../../dao/CartManager.js')

const newCartManager = new CartManager()
const cartRouter = express.Router()

cartRouter.get('/', async (req, res) => {
  try {
    const carts = await newCartManager.getCarts()

    if (!carts) return res.status(404).json({ message: 'No carts were found' })

    res.status(200).json({ carts })
  } catch (error) {
    console.error(error)
    res.status(500).json({
      message: 'Error del servidor al obtener los carritos',
      details: error.message
    })
  }
})

cartRouter.post('/', async (req, res) => {
  const products = req.body

  try {
    const newCart = new Cart(products)
    const savedCart = await newCart.save()

    res.status(201).json({
      message: 'Carrito creado con éxito',
      cart: savedCart
    })
  } catch (error) {
    console.error(error)
    res.status(500).json({
      message: 'Error del servidor al crear un nuevo carrito',
      details: error.message
    })
  }
})

cartRouter.get('/:cid', async (req, res) => {
  const { cid } = req.params
  try {
    const foundCart = await newCartManager.getCartById(cid)

    if (!foundCart) {
      return res.status(404).json({ message: 'Carrito no encontrado' })
    }

    res.json(foundCart)
  } catch (error) {
    console.error(error)
    res.status(500).json({
      message: 'Error del servidor al obtener el carrito',
      details: error.message
    })
  }
})

cartRouter.delete('/:cid', async (req, res) => {
  const { cid } = req.params

  try {
    const cartToDelete = await newCartManager.deleteAllProductsFromCart(cid)

    if (!cartToDelete)
      return res.status(404).json({ message: 'Carrito no encontrado' })

    const carts = await newCartManager.getCarts()
    req.io.emit('cartUpdate', carts)

    res.status(200).json({
      message: 'Carrito eliminado exitosamente.',
      data: cartToDelete
    })
  } catch (error) {
    console.error(error)
    res.status(500).json({
      message: 'Error del servidor al eliminar el carrito',
      details: error.message
    })
  }
})

cartRouter.put('/:cid', async (req, res) => {
  const { cid } = req.params
  const newProducts = req.body

  if (!Array.isArray(newProducts)) {
    return res.status(400).json({
      message: 'Los nuevos productos deben ser un array para poder ser enviados'
    })
  }

  try {
    const foundCart = await newCartManager.updateEntireCart(cid, newProducts)

    if (!foundCart) {
      return res.status(404).json({ message: 'Carrito no encontrado' })
    }

    res.json(foundCart)
  } catch (error) {
    console.error(error)
    res.status(500).json({
      message: 'Error  del servidor al actualizar el carrito',
      details: error.message
    })
  }
})

cartRouter.put('/:cid/product/:pid', async (req, res) => {
  const { cid, pid } = req.params
  const { newQty } = req.body

  const parsedQty = parseInt(newQty)

  if (isNaN(parsedQty) || parsedQty === undefined) {
    return res.status(400).json({
      message:
        'La nueva cantidad establecida para el producto determinado debe ser un número válido en el cuerpo de la solicitud.'
    })
  }

  try {
    const foundCart = await newCartManager.updateProductQtyFromSelectedCart(
      cid,
      pid,
      parsedQty
    )

    if (!foundCart)
      return res.status(404).json({ message: 'Carrito no encontrado' })

    return res.json(foundCart)
  } catch (error) {
    console.error(error)
    return res.status(500).json({
      message:
        'Error del servidor al actualizar la cantidad deseada del producto',
      details: error.message
    })
  }
})

cartRouter.post('/:cid/product/:pid', async (req, res) => {
  const { cid, pid } = req.params

  try {
    const foundCart = await newCartManager.addProductToSelectedCart(cid, pid)

    if (!foundCart)
      return res.status(404).json({ message: 'Carrito no encontrado' })

    const carts = await newCartManager.getCarts()
    req.io.emit('cartUpdate', carts)

    res.status(200).json({
      message: 'Producto añadido al carrito exitosamente.',
      data: foundCart
    })
  } catch (error) {
    console.error(error)
    return res.status(500).json({
      message: 'Error del servidor al añadir el producto al carrito',
      details: error.message
    })
  }
})

cartRouter.delete('/:cid/product/:pid', async (req, res) => {
  const { cid, pid } = req.params

  try {
    const foundCart = await newCartManager.deleteProductFromSelectedCart(
      cid,
      pid
    )

    if (!foundCart)
      return res.status(404).json({ message: 'Carrito no encontrado' })

    const carts = await newCartManager.getCarts()
    req.io.emit('cartUpdate', carts)

    res.status(200).json({
      message: 'Producto eliminado exitosamente.',
      data: foundCart
    })
  } catch (error) {
    console.error(error)
    return res.status(500).json({
      message: 'Error del servidor al eliminar el producto del carrito',
      details: error.message
    })
  }
})

module.exports = cartRouter
