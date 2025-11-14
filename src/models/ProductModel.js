const mongoose = require('mongoose')
const mongoosePaginate = require('mongoose-paginate-v2')

const productSchema = new mongoose.Schema({
  title: { type: String },
  description: { type: String },
  price: { type: Number },
  category: { type: String, index: true },
  stock: { type: Number, default: 0 },
  status: { type: Boolean, default: true },
  code: { type: Number },
  thumbnail: { type: String, default: null }
})

productSchema.plugin(mongoosePaginate)

const Product = mongoose.model('Product', productSchema)

module.exports = Product

//falta ponerle los required a los campos
