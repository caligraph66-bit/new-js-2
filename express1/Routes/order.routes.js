import express from "express";
import {
  getAllOrders,
  customerOrders,
  getOneOrder,
  createOrder,
  orderStatus,
  deleteOrder,
} from "../controller/ordercontroller.js";

const route = express.Router();

// specific routes before dynamic :id
route.get("/all-orders", getAllOrders);
route.get("/customer/:id", customerOrders);
route.get("/:id", getOneOrder);
route.post("/create", createOrder);
route.put("/status/:orderid", orderStatus);
route.delete("/delete/:id", deleteOrder);

export default route;
