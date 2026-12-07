//ALWAYS UPDATE THIS FILE WHEN YOU CREATE A NEW ROUTE OR CONTROLLER

import express from 'express'
import chalk from 'chalk'
//update routes
import userRoute from './Routes/user.routes.js'
import productRoutes from './Routes/product.routes.js'
import categoryRoutes from './Routes/category.routes.js'
import orderRoutes from './Routes/order.routes.js'
import paymentRoutes from './Routes/payment.routes.js'


const app = express()

app.use(express.json())//middleware

//when no JSON body is sent req.body is undefined in Express 5, which would crash the controllers
app.use((req, res, next) => {
    if (req.body === undefined) {
        req.body = {}
    }
    next()
})

//update
app.use('/user', userRoute)
app.use('/product', productRoutes)
app.use('/category', categoryRoutes)
app.use('/order', orderRoutes)
app.use('/payment', paymentRoutes)

//endpoints
app.get('/health', (req, res) => {
    res.json({ status: 'ok' })
})
/* testing the server
app.get('/all',(req, res)=>{
    res.json(users)
})
*/

//unknown routes
app.use((req, res) => {
    res.status(404).json({ error: 'Route not found!' })
})

//error handler (e.g. invalid JSON in the request body)
app.use((err, req, res, next) => {
    const status = err.status || 500
    res.status(status).json({ error: status === 500 ? 'Something went wrong!' : err.message })
})

//create a server
app.listen(3003, () => {
    console.log(chalk.magenta('server is running on http://localhost:3003'))
})
