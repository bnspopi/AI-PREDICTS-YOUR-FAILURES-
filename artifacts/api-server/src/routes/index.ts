import { Router, type IRouter } from "express";
import healthRouter from "./health";
import prophecyRouter from "./prophecy";

const router: IRouter = Router();

router.use(healthRouter);
router.use(prophecyRouter);

export default router;
