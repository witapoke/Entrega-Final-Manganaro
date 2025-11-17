const CartModel = require('../models/CartModel.js')
const ProductModel = require('../models/ProductModel.js')

class CartManager {
  constructor() {
    this.model = CartModel
  }

  async getCarts() {
    const carts = await this.model
      .find({})
      .populate('products.productInfo')
      .lean()
    return carts
  }

  async createCart(newCart) {
    const createdCart = await this.model.create(newCart)
    return createdCart.toObject()
  }

  async getCartById(id) {
    const cart = await this.model
      .findById(id)
      .populate('products.productInfo')
      .lean()
    return cart
  }

  async addProductToSelectedCart(cartId, productId) {
    const cartSelected = await this.model.findById(cartId)

    const productInCart = cartSelected.products?.findIndex(
      (p) => p.productInfo.toString() === productId.toString()
    )

    if (productInCart >= 0) {
      cartSelected.products[productInCart].quantity += 1
    } else {
      cartSelected.products.push({
        productInfo: productId,
        quantity: 1
      })
    }

    const savedCart = await cartSelected.save()

    return savedCart
  }

  async deleteProductFromSelectedCart(cartId, productId) {
    const cartSelected = await this.model.findById(cartId)

    const productInCart = cartSelected.products.findIndex(
      (p) => p.productInfo.toString() === productId.toString()
    )

    if (cartSelected.products[productInCart].quantity > 1) {
      cartSelected.products[productInCart].quantity--
    } else {
      const filteredProducts = cartSelected.products.filter(
        (p) => p.productInfo.toString() !== productId
      )
      cartSelected.products = filteredProducts
    }

    const savedCart = await cartSelected.save()

    return savedCart
  }

  async updateProductQtyFromSelectedCart(cartId, productId, newQty) {
    const selectedCart = await this.model.findById(cartId)

    if (!selectedCart) return null

    const productInCart = selectedCart.products.findIndex(
      (p) => p.productInfo.toString() === productId.toString()
    )

    if (productInCart === -1) {
      return selectedCart
    } else {
      selectedCart.products[productInCart].quantity = newQty
    }

    await selectedCart.save()

    return selectedCart
  }

  async updateEntireCart(id, newProducts) {
    const cartToUpdate = await this.model
      .findByIdAndUpdate(
        id,
        {
          $set: { products: newProducts }
        },
        { new: true }
      )
      .populate('products.productInfo')

    return cartToUpdate
  }

  async deleteAllProductsFromCart(id) {
    const cartToDelete = await this.model
      .findByIdAndUpdate(
        id,
        {
          $set: { products: [] }
        },
        { new: true }
      )
      .populate('products.productInfo')

    return cartToDelete
  }
}

module.exports = CartManager
