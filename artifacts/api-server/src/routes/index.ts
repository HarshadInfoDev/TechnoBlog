import { Router, type IRouter } from "express";
import healthRouter from "./health.js";
import blogsRouter from "./blogs.js";
import adminRouter from "./admin.js";

const router: IRouter = Router();

router.use(healthRouter);
router.use(blogsRouter);
router.use(adminRouter);

export default router;
