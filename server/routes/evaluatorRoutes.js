import { Router } from "express";
import { evaluatorDashboard, evaluate } from "../controllers/evaluatorController.js";
import { protect, approvedEvaluator } from "../middleware/auth.js";
const router = Router();
router.use(protect, approvedEvaluator);
router.get("/dashboard", evaluatorDashboard);
router.post("/submissions/:id/evaluate", evaluate);
export default router;
