import express from "express";
import {
  getAllPayments,
  getPaymentById,
  createPayment,
  updatePayment,
  paymentHistory,
} from "../controller/paymentcontroller.js";

const route = express.Router();

// specific routes before dynamic :id
route.get("/all-payments", getAllPayments);
route.get("/history/:userid", paymentHistory);
route.get("/:id", getPaymentById);
route.post("/create", createPayment);
route.put("/update/:id", updatePayment);

export default route;
