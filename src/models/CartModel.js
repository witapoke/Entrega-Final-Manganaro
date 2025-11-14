const mongoose = require('mongoose')
const mongoosePaginate = require('mongoose-paginate-v2')

const cartSchema = new mongoose.Schema({
  products: [
    {
      productInfo: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Product',
        required: true
      },
      quantity: {
        type: Number,
        required: true
      },
      _id: false
    }
  ]
})

const Cart = mongoose.model('Cart', cartSchema)

module.exports = Cart
