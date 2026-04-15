import { Router, type IRouter } from "express";
import healthRouter from "./health.js";
import adminRouter from "./admin/index.js";
import ordersRouter from "./orders.js";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/admin", adminRouter);
router.use("/orders", ordersRouter);

export default router;
