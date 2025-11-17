const express = require('express')
const handlebars = require('express-handlebars')
const http = require('http')
const { Server } = require('socket.io')
const connectDB = require('./src/utils/mongo')
const productsRouter = require('./src/router/apiRouter/ProductsRouter')
const cartRouter = require('./src/router/apiRouter/CartRouter')
const viewsRouter = require('./src/router/viewsRouter/viewsRouter')
const path = require('path')
const ProductManager = require('./src/dao/ProductManager')
const CartManager = require('./src/dao/CartManager')

const app = express()
const PORT = 8080

const server = http.createServer(app)
const io = new Server(server)

app.engine(
  'handlebars',
  handlebars.engine({
    defaultLayout: 'main',
    layoutsDir: path.join(__dirname, 'src', 'views', 'layouts'),
    allowProtoPropertiesByDefault: true,
    allowProtoMethodsByDefault: true,
    helpers: {
      eq: function (a, b) {
        return a === b
      },
      gt: function (a, b) {
        return a > b
      },
      multiply: function (a, b) {
        if (typeof a === 'number' && typeof b === 'number') {
          return (a * b).toFixed(2)
        }
        return 0.0
      }
    }
  })
)
app.set('views', path.join(__dirname, 'src', 'views'))
app.set('view engine', 'handlebars')

app.use(express.json())
app.use(express.urlencoded({ extended: true }))
app.use(express.static(path.join(__dirname, 'public')))

app.use((req, res, next) => {
  req.io = io
  next()
})

const newProductManager = new ProductManager()
const newCartManager = new CartManager()

io.on('connection', async (socket) => {
  console.log('cliente ', socket.id, ' conectado')

  try {
    const products = await newProductManager.getAll()
    socket.emit('productsUpdate', products)
  } catch (error) {
    console.error('Error al emitir productos al cliente:', error)
  }

  try {
    const carts = await newCartManager.getCarts()
    socket.emit('cartUpdate', carts)
  } catch (error) {
    console.error('Error al emitir productos al cliente:', error)
  }

  socket.on('disconnect', () => {
    console.log('cliente ', socket.id, ' desconectado')
  })
})

app.use('/api/products', productsRouter)
app.use('/api/carts', cartRouter)
app.use('/views', viewsRouter)

const startServer = async () => {
  await connectDB()

  server.listen(PORT, () => console.log('App listening to port', PORT))
}

startServer()
