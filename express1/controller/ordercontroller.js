import database from "../Db/database.js";
const orders = database.orders
const users = database.users
const products = database.products
const orderItems = database.order_items

//put the stock of an order's items back (used when an order is cancelled or deleted)
const restockOrder = (orderId) => {
    orderItems
        .filter((item) => item.order_id === orderId)
        .forEach((item) => {
            const product = products.find((p) => p.id === item.product_id)
            if (product) {
                product.stock += item.quantity
            }
        })
}

//get all the orders + order items + customer who placed the order
export const getAllOrders = (req, res) => {

    const allOrders = orders.map((order) => {
        //customer who placed the order
        const customer = users.find((u) => u.id === order.user_id)
        const items = orderItems.filter((item) => item.order_id === order.id).map((item) => {
            const product = products.find((p) => p.id === item.product_id)

            return {
                ...item,
                product
            }
        })

        return {
            ...order,
            customer,
            items
        }

    })

    return res.json({
        "count": allOrders.length,
        "orders": allOrders
    })
}

//get all orders from a specific customer + the items
export const customerOrders = (req, res) => {
    //customer id
    const { id } = req.params

    //check if the customer exists
    const customer = users.find((u) => u.id === Number(id))
    if (!customer) {
        return res.status(404).json({ error: "customer not found!!" })
    }

    const customerOrdersOnly = orders.filter((o) => o.user_id === Number(id))
    const allCustomerOrders = customerOrdersOnly.map((order) => {
        const items = orderItems.filter((item) => item.order_id === order.id).map((item) => {
            const product = products.find((p) => p.id === item.product_id)

            return {
                ...item,
                product
            }
        })

        return {
            ...order,
            customer,
            items
        }

    })

    return res.json({
        "count": allCustomerOrders.length,
        "orders": allCustomerOrders
    })

}

//get a single order + items + customer
export const getOneOrder = (req, res) => {
    //order id from the params
    const { id } = req.params
    const order = orders.find((o) => o.id === Number(id))

    //check if the order exists
    if (!order) {
        return res.status(404).json({ error: `Order with ID ${id} does not exist` })
    }

    const customer = users.find((u) => u.id === order.user_id)
    const items = orderItems.filter((item) => item.order_id === order.id).map((item) => {
        const product = products.find((p) => p.id === item.product_id)

        return {
            ...item,
            product
        }
    })

    return res.json({
        ...order,
        customer,
        items
    })

}

//Create order
/**Postman request body
 * {
    "user_id": 4,
    "order_items": [
        {
            "product_id": 1,
            "quantity": 1
        },
        {
            "product_id": 2,
            "quantity": 1
        }
      ]
    }
 */
export const createOrder = (req, res) => {
    //get order details from the request body
    const { user_id, order_items } = req.body

    //check if customer exists
    const customer = users.find((u) => u.id === Number(user_id))
    if (!customer) {
        return res.status(404).json({ error: "customer not found!!" })
    }
    //validate that order Items is an array and that it is not empty
    if (!Array.isArray(order_items) || order_items.length === 0) {
        return res.status(400).json({ error: "Order must have at least one item" })
    }
    //Prepare the order and calculate the total amount
    let total_amount = 0;

    const newOrderItems = [];
    //keeps track of how much of each product is requested (in case the same product is listed twice)
    const requestedQuantity = {}
    //next free order item id
    let nextItemId = orderItems.length > 0 ? Math.max(...orderItems.map((i) => i.id)) + 1 : 1

    for (const item of order_items) {
        //check if the product exists
        const product = products.find((p) => p.id === Number(item?.product_id))
        if (!product) {
            return res.status(404).json({ "error": `product with id of ${item?.product_id} does not exist` })
        }

        //check that the item quantity is a positive integer
        if (!Number.isInteger(item.quantity) || item.quantity <= 0) {
            return res.status(400).json({ "error": "Quantity must be a positive integer" })
        }

        //check if there is enough stock
        requestedQuantity[product.id] = (requestedQuantity[product.id] || 0) + item.quantity
        if (product.stock < requestedQuantity[product.id]) {
            return res.status(400).json({ "error": `Insufficient stock for ${product.product_name}` })
        }

        //calculate the totals using the product price
        total_amount += product.price * item.quantity

        newOrderItems.push({
            id: nextItemId++,
            product_id: product.id,
            quantity: item.quantity,
            unit_price: product.price
        })

    }

    //// Generate the new order ID: highest existing ID + 1, or 1 if there are no orders yet
    const order_id = orders.length > 0 ? Math.max(...orders.map((o) => o.id)) + 1 : 1

    const newOrder = {
        id: order_id,
        user_id: Number(user_id),
        total_amount,
        status: "pending",
        created_at: new Date().toISOString()
    }

    //save the newOrder
    orders.push(newOrder)

    //add the order items (linked to the new order) and reduce the stock
    const savedItems = newOrderItems.map((item) => ({ ...item, order_id }))
    savedItems.forEach((item) => {
        orderItems.push(item)
        const product = products.find((p) => p.id === item.product_id)
        product.stock -= item.quantity
    })

    return res.status(201).json({
        "success": true,
        "message": "order was created successfully",
        "order": {
            ...newOrder,
            customer,
            items: savedItems.map((item) => ({
                ...item,
                product: products.find((p) => p.id === item.product_id)
            }))
        }
    })
}

/**
 *
 * req body to pass in postman
 * {
    "status": "processing"
   }
 */
//update order status
export const orderStatus = (req, res) => {
    const { orderid } = req.params
    const { status } = req.body

    //check if the order exists
    const order = orders.find((o) => o.id === Number(orderid))

    if (!order) {
        return res.status(404).json({ "error": `Order with id ${orderid} does not exist` });
    }

    //validate status
    const validStatus = ["pending", "processing", "completed", "cancelled"]
    const newStatus = String(status).toLowerCase()

    if (!validStatus.includes(newStatus)) {
        return res.status(400).json({ "error": "invalid order status!!" })
    }

    //a cancelled order has already given its stock back, so it can't be reopened
    if (order.status === "cancelled" && newStatus !== "cancelled") {
        return res.status(400).json({ "error": "A cancelled order cannot be reopened" })
    }

    //give the stock back when an order gets cancelled
    if (newStatus === "cancelled" && order.status !== "cancelled" && order.status !== "completed") {
        restockOrder(order.id)
    }

    order.status = newStatus;

    return res.status(200).json({
        "message": "Order was updated successfully",
        order
    })

}

//delete order method
export const deleteOrder = (req, res) => {
    const { id } = req.params

    //find the orderIndex
    const orderIndex = orders.findIndex((o) => o.id === Number(id)) //return order index

    //check if order exists
    if (orderIndex === -1) {
        return res.status(404).json({
            error: `Order with ID ${id} does not exist`
        });
    }

    const [deletedOrder] = orders.splice(orderIndex, 1)

    //an order that was still open gives its stock back
    if (deletedOrder.status === "pending" || deletedOrder.status === "processing") {
        restockOrder(deletedOrder.id)
    }

    //delete associated order items (the array is edited in place because orderItems is a const)
    for (let i = orderItems.length - 1; i >= 0; i--) {
        if (orderItems[i].order_id === deletedOrder.id) {
            orderItems.splice(i, 1)
        }
    }

    return res.status(200).json({ "message": "Order was deleted successfully" })
}
