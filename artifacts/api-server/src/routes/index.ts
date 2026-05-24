import { Router, type IRouter } from "express";
import healthRouter from "./health";
import hrRouter from "./hr";
import riskRouter from "./risk";

const router: IRouter = Router();

router.use(healthRouter);
router.use(hrRouter);
router.use(riskRouter);

export default router;
