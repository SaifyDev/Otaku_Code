import { Router } from "express";
import authRouter from "./auth.js";
import usersRouter from "./users.js";
import productsRouter from "./products.js";
import inventoryRouter from "./inventory.js";
import ordersRouter from "./orders.js";

const router = Router();

router.use("/auth", authRouter);
router.use("/users", usersRouter);
router.use("/products", productsRouter);
router.use("/inventory", inventoryRouter);
router.use("/orders", ordersRouter);

export default router;
