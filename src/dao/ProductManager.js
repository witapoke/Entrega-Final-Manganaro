const ProductModel = require('../models/ProductModel.js')

class ProductsManager {
  constructor() {
    this.model = ProductModel
  }

  async getAll() {
    const products = await this.model.find({}).lean()
    return products
  }

  async addProducts(newProduct) {
    const productCreated = await this.model.create(newProduct)
    return productCreated.toObject()
  }

  async getProductById(id) {
    const foundProduct = await this.model.findById(id).lean()
    return foundProduct
  }

  async updateProductById(id, updatedFields) {
    const { _id, ...fieldsToUpdate } = updatedFields

    const updatedProduct = await this.model
      .findByIdAndUpdate(id, { $set: fieldsToUpdate }, { new: true })
      .lean()

    return updatedProduct
  }

  async deleteProduct(id) {
    const productToDelete = await this.model.findByIdAndDelete(id)
    return productToDelete
  }

  async getPaginatedProducts(query = {}, options = {}) {
    const paginatedProducts = await this.model.paginate(query, options)
    return paginatedProducts
  }
}

module.exports = ProductsManager
