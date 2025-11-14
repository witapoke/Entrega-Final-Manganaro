const mongoose = require('mongoose')
const Product = require('../models/ProductModel.js')

const MONGO_URI =
  'mongodb+srv://ignaciomanganaro22_db_user:Reformednacho90@entregafinalmanganaro.hbtzdha.mongodb.net/?appName=EntregaFinalManganaro'

const productsToShow = [
  {
    title: 'Essence Mascara Lash Princess',
    description:
      'The Essence Mascara Lash Princess is a popular mascara known for its volumizing and lengthening effects. Achieve dramatic lashes with this long-lasting and cruelty-free formula.',
    price: 9.99,
    category: 'beauty',
    stock: 99,
    status: true,
    code: 1,
    thumbnail:
      'https://cdn.dummyjson.com/product-images/beauty/essence-mascara-lash-princess/thumbnail.webp'
  },
  {
    title: 'Eyeshadow Palette with Mirror',
    description:
      "The Eyeshadow Palette with Mirror offers a versatile range of eyeshadow shades for creating stunning eye looks. With a built-in mirror, it's convenient for on-the-go makeup application.",
    price: 19.99,
    category: 'beauty',
    stock: 34,
    status: true,
    code: 2,
    thumbnail:
      'https://cdn.dummyjson.com/product-images/beauty/eyeshadow-palette-with-mirror/thumbnail.webp'
  },
  {
    title: 'Powder Canister',
    description:
      'The Powder Canister is a finely milled setting powder designed to set makeup and control shine. With a lightweight and translucent formula, it provides a smooth and matte finish.',
    price: 14.99,
    category: 'beauty',
    stock: 89,
    status: true,
    code: 3,
    thumbnail:
      'https://cdn.dummyjson.com/product-images/beauty/powder-canister/thumbnail.webp'
  },
  {
    title: 'Red Lipstick',
    description:
      'The Red Lipstick is a classic and bold choice for adding a pop of color to your lips. With a creamy and pigmented formula, it provides a vibrant and long-lasting finish.',
    price: 12.99,
    category: 'beauty',
    stock: 91,
    status: true,
    code: 4,
    thumbnail:
      'https://cdn.dummyjson.com/product-images/beauty/red-lipstick/thumbnail.webp'
  },
  {
    title: 'Red Nail Polish',
    description:
      'The Red Nail Polish offers a rich and glossy red hue for vibrant and polished nails. With a quick-drying formula, it provides a salon-quality finish at home.',
    price: 8.99,
    category: 'beauty',
    stock: 79,
    status: true,
    code: 5,
    thumbnail:
      'https://cdn.dummyjson.com/product-images/beauty/red-nail-polish/thumbnail.webp'
  },
  {
    title: 'Calvin Klein CK One',
    description:
      "CK One by Calvin Klein is a classic unisex fragrance, known for its fresh and clean scent. It's a versatile fragrance suitable for everyday wear.",
    price: 49.99,
    category: 'fragrances',
    stock: 29,
    status: true,
    code: 6,
    thumbnail:
      'https://cdn.dummyjson.com/product-images/fragrances/calvin-klein-ck-one/thumbnail.webp'
  },
  {
    title: 'Chanel Coco Noir Eau De',
    description:
      'Coco Noir by Chanel is an elegant and mysterious fragrance, featuring notes of grapefruit, rose, and sandalwood. Perfect for evening occasions.',
    price: 129.99,
    category: 'fragrances',
    stock: 58,
    status: true,
    code: 7,
    thumbnail:
      'https://cdn.dummyjson.com/product-images/fragrances/chanel-coco-noir-eau-de/thumbnail.webp'
  },
  {
    title: "Dior J'adore",
    description:
      "J'adore by Dior is a luxurious and floral fragrance, known for its blend of ylang-ylang, rose, and jasmine. It embodies femininity and sophistication.",
    price: 89.99,
    category: 'fragrances',
    stock: 98,
    status: true,
    code: 8,
    thumbnail:
      "https://cdn.dummyjson.com/product-images/fragrances/dior-j'adore/thumbnail.webp"
  },
  {
    title: 'Dolce Shine Eau de',
    description:
      "Dolce Shine by Dolce & Gabbana is a vibrant and fruity fragrance, featuring notes of mango, jasmine, and blonde woods. It's a joyful and youthful scent.",
    price: 69.99,
    category: 'fragrances',
    stock: 4,
    status: true,
    code: 9,
    thumbnail:
      'https://cdn.dummyjson.com/product-images/fragrances/dolce-shine-eau-de/thumbnail.webp'
  },
  {
    title: 'Gucci Bloom Eau de',
    description:
      "Gucci Bloom by Gucci is a floral and captivating fragrance, with notes of tuberose, jasmine, and Rangoon creeper. It's a modern and romantic scent.",
    price: 79.99,
    category: 'fragrances',
    stock: 91,
    status: true,
    code: 10,
    thumbnail:
      'https://cdn.dummyjson.com/product-images/fragrances/gucci-bloom-eau-de/thumbnail.webp'
  },
  {
    title: 'Annibale Colombo Bed',
    description:
      'The Annibale Colombo Bed is a luxurious and elegant bed frame, crafted with high-quality materials for a comfortable and stylish bedroom.',
    price: 1899.99,
    category: 'furniture',
    stock: 88,
    status: true,
    code: 11,
    thumbnail:
      'https://cdn.dummyjson.com/product-images/furniture/annibale-colombo-bed/thumbnail.webp'
  },
  {
    title: 'Annibale Colombo Sofa',
    description:
      'The Annibale Colombo Sofa is a sophisticated and comfortable seating option, featuring exquisite design and premium upholstery for your living room.',
    price: 2499.99,
    category: 'furniture',
    stock: 60,
    status: true,
    code: 12,
    thumbnail:
      'https://cdn.dummyjson.com/product-images/furniture/annibale-colombo-sofa/thumbnail.webp'
  },
  {
    title: 'Bedside Table African Cherry',
    description:
      'The Bedside Table in African Cherry is a stylish and functional addition to your bedroom, providing convenient storage space and a touch of elegance.',
    price: 299.99,
    category: 'furniture',
    stock: 64,
    status: true,
    code: 13,
    thumbnail:
      'https://cdn.dummyjson.com/product-images/furniture/bedside-table-african-cherry/thumbnail.webp'
  },
  {
    title: 'Knoll Saarinen Executive Conference Chair',
    description:
      'The Knoll Saarinen Executive Conference Chair is a modern and ergonomic chair, perfect for your office or conference room with its timeless design.',
    price: 499.99,
    category: 'furniture',
    stock: 26,
    status: true,
    code: 14,
    thumbnail:
      'https://cdn.dummyjson.com/product-images/furniture/knoll-saarinen-executive-conference-chair/thumbnail.webp'
  },
  {
    title: 'Wooden Bathroom Sink With Mirror',
    description:
      'The Wooden Bathroom Sink with Mirror is a unique and stylish addition to your bathroom, featuring a wooden sink countertop and a matching mirror.',
    price: 799.99,
    category: 'furniture',
    stock: 7,
    status: true,
    code: 15,
    thumbnail:
      'https://cdn.dummyjson.com/product-images/furniture/wooden-bathroom-sink-with-mirror/thumbnail.webp'
  }
]

const connectDB = async () => {
  try {
    await mongoose.connect(MONGO_URI)

    // const productCount = await Product.countDocuments()

    // if (productCount === 0) {
    //   console.log('-> Base de datos vacía. Iniciando seeding...')

    //   await Product.insertMany(productsToShow)

    //   console.log('-> Seeding completado con datos de prueba.')
    // } else {
    //   console.log(
    //     `-> Base de datos ya contiene ${productCount} productos. Seeding omitido.`
    //   )
    // }
  } catch (error) {
    // console.error(
    //   'ERROR: No se pudo conectar a la base de datos o realizar el seeding.',
    //   error
    // )
    // process.exit(1)
  }
}

module.exports = connectDB
