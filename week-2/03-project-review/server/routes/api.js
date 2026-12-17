import { Router } from "express";
import { createRubric, listRubrics } from "../controllers/rubrics.js";
import { createSubmission, listSubmissions } from "../controllers/submissions.js";
import { generateReview, listReviews, approveReview } from "../controllers/reviews.js";

const router = Router();
router.route("/rubrics").get(listRubrics).post(createRubric);
router.route("/submissions").get(listSubmissions).post(createSubmission);
router.route("/submissions/:id/reviews").get(listReviews).post(generateReview);
router.patch("/reviews/:id/approve", approveReview);
export default router;
