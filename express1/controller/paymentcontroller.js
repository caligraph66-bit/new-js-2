import database from "../Db/database.js"
const payments = database.payments
const orders = database.orders
const users = database.users

const validStatus = ["pending", "completed", "failed", "refunded"]

//getting all the payments
export const getAllPayments = (req, res) => {
    return res.json(payments)
}

//getting a single payment
export const getPaymentById = (req, res) => {
    //get the payment id
    const { id } = req.params
    const payment = payments.find((p) => p.id === Number(id))

    //check if the payment was found
    if (!payment) {
        return res.status(404).json({ error: "payment not found" })
    }

    return res.status(200).json(payment)
}

//creating payment
export const createPayment = (req, res) => {
    //id, order_id, amount,payment_method, transaction_reference, status, paid_at
    const { order_id, amount, payment_method, transaction_reference, status } = req.body

    //the order being paid for must exist
    const order = orders.find((o) => o.id === Number(order_id))
    if (!order) {
        return res.status(404).json({ error: "order not found" })
    }

    //input validation
    const numericAmount = Number(amount)
    if (amount == null || amount === "" || !Number.isFinite(numericAmount) || numericAmount <= 0) {
        return res.status(400).json({ error: "amount must be a number greater than 0" })
    }
    if (!payment_method) {
        return res.status(400).json({ error: "payment_method is required" })
    }

    const paymentStatus = status ? String(status).toLowerCase() : "pending"
    if (!validStatus.includes(paymentStatus)) {
        return res.status(400).json({ error: "invalid payment status!!" })
    }

    const newPayment = {
        id: payments.length > 0 ? Math.max(...payments.map((p) => p.id)) + 1 : 1,
        order_id: order.id,
        amount: numericAmount,
        payment_method,
        transaction_reference: transaction_reference ?? null,
        status: paymentStatus,
        paid_at: paymentStatus === "completed" ? new Date().toISOString() : null
    }

    //adding the new payment to the array
    payments.push(newPayment);

    return res.status(201).json({
        "message": "payment added successfully",
        "payment": newPayment,
        "payments": payments
    })
}


//updating payment
export const updatePayment = (req, res) => {
    //payment id and status
    const { id } = req.params;
    const { status } = req.body;

    //get the payment
    const payment = payments.find((p) => p.id === Number(id))
    if (!payment) {
        return res.status(404).json({ error: "payment not found" })
    }

    //validate the status
    const newStatus = String(status).toLowerCase()
    if (!validStatus.includes(newStatus)) {
        return res.status(400).json({ error: "invalid payment status!!" })
    }

    //updating the status
    payment.status = newStatus

    //record the time the payment was completed
    if (newStatus === "completed" && !payment.paid_at) {
        payment.paid_at = new Date().toISOString()
    }

    return res.status(200).json({
        "message": "Update was successful!!",
        "payment": payment
    })
}


//get user payment history
export const paymentHistory = (req, res) => {
    //user id
    const { userid } = req.params

    const user = users.find((u) => u.id === Number(userid));
    if (!user) {
        return res.status(404).json({ error: "user not found" })
    }

    //all orders that belong to this user
    const userOrders = orders.filter((o) => o.user_id === Number(userid))

    //payments made for those orders
    const history = payments
        .filter((payment) => userOrders.some((o) => o.id === payment.order_id))
        .map((payment) => ({
            ...payment,
            order: userOrders.find((o) => o.id === payment.order_id)
        }))

    return res.json({
        user,
        "count": history.length,
        "paymentHistory": history
    })

}
