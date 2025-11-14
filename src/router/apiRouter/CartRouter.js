const express = require('express')
const Cart = require('../../models/CartModel.js')
const CartManager = require('../../dao/CartManager.js')

const newCartManager = new CartManager()
const cartRouter = express.Router()

cartRouter.get('/', async (req, res) => {
  const carts = await newCartManager.getCarts()

  res.status(200).json({ carts })
})

cartRouter.post('/', async (req, res) => {
  const products = req.body

  try {
    const newCart = new Cart(products)

    const savedCart = await newCart.save()

    res.status(201).json({
      message: 'Carrito creado con éxito',
      cartId: savedCart._id,
      cart: savedCart
    })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

cartRouter.get('/:id', async (req, res) => {
  try {
    const cartId = req.params.id
    const foundCart = await newCartManager.getCartProducts(cartId)

    if (!foundCart) {
      return res.status(404).json({ error: 'Carrito no encontrado' })
    }

    res.json(foundCart)
  } catch (error) {
    res
      .status(500)
      .json({ error: 'Error al obtener el carrito', details: error.message })
  }
})

cartRouter.delete('/:id', async (req, res) => {
  const { id } = req.params

  const cartToDelete = await newCartManager.deleteCartProducts(id)

  if (!cartToDelete)
    return res.status(404).json({ message: 'Cart not found to be deleted' })

  return res.json(cartToDelete)
})

cartRouter.put('/:id', async (req, res) => {
  const { id } = req.params
  const newProducts = req.body

  if (!Array.isArray(newProducts)) {
    return res.status(400).json({ message: 'newProducts must be an array' })
  }

  try {
    const foundCart = await newCartManager.updateCart(id, newProducts)

    if (!foundCart) {
      return res.status(404).json({ message: 'Cart not found' })
    }

    res.json(foundCart)
  } catch (error) {
    console.error(error)
    res.status(500).json({
      message: 'Error interno del servidor al actualizar el carrito',
      details: error.message
    })
  }
})

cartRouter.put('/:id/product/:pid', async (req, res) => {
  const { id, pid } = req.params
  const { newQty } = req.body

  const parsedQty = parseInt(newQty)

  if (isNaN(parsedQty) || parsedQty === undefined) {
    return res.status(400).json({
      message:
        'New quantity debe ser un número válido en el cuerpo de la solicitud.'
    })
  }

  try {
    const foundCart = await newCartManager.updateProductFromSelectedCart(
      id,
      pid,
      parsedQty
    )

    if (!foundCart) return res.status(404).json({ message: 'Cart not found' })

    return res.json(foundCart)
  } catch (error) {
    console.error(error)
    return res
      .status(500)
      .json({ message: 'Error interno del servidor', details: error.message })
  }
})

cartRouter.post('/:id/product/:pid', async (req, res) => {
  const { id, pid } = req.params

  const foundCart = await newCartManager.addProductToSelectedCart(id, pid)

  if (!foundCart) return res.status(404).json({ message: 'Cart not found' })

  res.json(foundCart)
})

cartRouter.delete('/:id/product/:pid', async (req, res) => {
  const { id, pid } = req.params

  const foundCart = await newCartManager.deleteProductFromSelectedCart(id, pid)

  if (!foundCart) return res.status(404).json({ message: 'Cart not found' })

  res.json(foundCart)
})

module.exports = cartRouter
