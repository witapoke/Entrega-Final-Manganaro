const mongoose = require('mongoose')
const Product = require('../models/ProductModel.js')

const MONGO_URI =
  'mongodb+srv://ignaciomanganaro22_db_user:Reformednacho90@entregafinalmanganaro.hbtzdha.mongodb.net/?appName=EntregaFinalManganaro'

const connectDB = async () => {
  try {
    await mongoose.connect(MONGO_URI)
  } catch (error) {
    console.error('ERROR: No se pudo conectar a la base de datos.', error)
  }
}

module.exports = connectDB
