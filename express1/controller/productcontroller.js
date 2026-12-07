import database from "../Db/database.js"

const products = database.products
const users = database.users

//next free product id (highest id + 1, so ids are never reused after a delete)
let nextId =
    products.length > 0 ? Math.max(...products.map((p) => Number(p.id) || 0)) + 1 : 1

//turns a raw id into a positive integer, or null if it is not valid
const parseId = (rawId) => {
    const id = Number(rawId)
    return Number.isInteger(id) && id > 0 ? id : null
}

//returns all the products
export const getAllProducts = (req, res) => {
    return res.json(products)
}

//get one product by Id
export const getOneProduct = (req, res) => {
    const id = parseId(req.params.id)
    if (!id) {
        return res.status(400).json({ error: "Invalid product ID!" })
    }

    const product = products.find((p) => p.id === id)
    if (!product) {
        return res.status(404).json({ error: "Product not found" })
    }
    return res.json(product)
}

//filter products by category (case-insensitive)
export const filterProductsByCategory = (req, res) => {
    const category = String(req.params.category).trim().toLowerCase()

    const filteredProducts = products.filter(
        (p) => String(p.category).toLowerCase() === category
    )
    if (filteredProducts.length === 0) {
        return res.status(404).json({ error: "no products in this category" })
    }
    return res.json(filteredProducts)
}

//adding a product
export const addProduct = (req, res) => {
    //product_name, description, price, category, seller_id, stock
    const { product_name, description, price, category, seller_id, stock = 0 } = req.body

    //input validation
    if (
        !product_name ||
        !description ||
        price == null ||
        !category ||
        seller_id == null
    ) {
        return res.status(400).json({ error: "All fields are required" })
    }

    const numericPrice = Number(price)
    const numericStock = Number(stock)
    if (Number.isNaN(numericPrice) || numericPrice < 0 || Number.isNaN(numericStock) || numericStock < 0) {
        return res.status(400).json({ error: "Price and stock must be valid non-negative numbers!" })
    }

    //the seller must exist
    const seller = users.find((u) => u.id === Number(seller_id))
    if (!seller) {
        return res.status(404).json({ error: "Seller not found!" })
    }

    const newProduct = {
        id: nextId++,
        product_name: String(product_name).trim(),
        description: String(description).trim(),
        price: numericPrice,
        category: String(category).trim().toLowerCase(),
        seller_id: seller.id,
        stock: numericStock
    }

    products.push(newProduct)

    return res.status(201).json({
        message: "New product added successfully!",
        product: newProduct,
        products
    })
}

//updating a product
export const updateProduct = (req, res) => {
    const id = parseId(req.params.id)
    if (!id) {
        return res.status(400).json({ error: "Invalid product ID!" })
    }

    const product = products.find((p) => p.id === id)
    if (!product) {
        return res.status(404).json({ error: "Product not found!" })
    }

    const {
        newProduct_name,
        newDescription,
        newPrice,
        newCategory,
        newSeller_id,
        newStock
    } = req.body

    //validate everything first so a bad value does not leave the product half updated
    let parsedPrice, parsedStock, seller
    if (newPrice !== undefined) {
        parsedPrice = Number(newPrice)
        if (Number.isNaN(parsedPrice) || parsedPrice < 0) {
            return res.status(400).json({ error: "Price must be a non-negative number!" })
        }
    }
    if (newStock !== undefined) {
        parsedStock = Number(newStock)
        if (Number.isNaN(parsedStock) || parsedStock < 0) {
            return res.status(400).json({ error: "Stock must be a non-negative number!" })
        }
    }
    if (newSeller_id !== undefined) {
        seller = users.find((u) => u.id === Number(newSeller_id))
        if (!seller) {
            return res.status(404).json({ error: "Seller not found!" })
        }
    }

    if (newProduct_name !== undefined) product.product_name = String(newProduct_name).trim()
    if (newDescription !== undefined) product.description = String(newDescription).trim()
    if (parsedPrice !== undefined) product.price = parsedPrice
    if (newCategory !== undefined) product.category = String(newCategory).trim().toLowerCase()
    if (seller !== undefined) product.seller_id = seller.id
    if (parsedStock !== undefined) product.stock = parsedStock

    return res.json({
        message: "Product updated successfully!",
        product
    })
}

//deleting a product
export const deleteProduct = (req, res) => {
    const id = parseId(req.params.id)
    if (!id) {
        return res.status(400).json({ error: "Invalid product ID!" })
    }

    const productIndex = products.findIndex((p) => p.id === id) //returns the index of that element
    if (productIndex === -1) {
        return res.status(404).json({ error: "Product does not exist!" })
    }

    const [deletedProduct] = products.splice(productIndex, 1)

    return res.json({
        message: "Product deleted successfully",
        product: deletedProduct
    })
}
