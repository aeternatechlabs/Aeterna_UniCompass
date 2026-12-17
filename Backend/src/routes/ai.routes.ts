import { Router } from "express";
import {
  evaluateProfile,
  handleAiChat,
  handleGlobalPathPreview,
  sendGlobalPathEmail,
} from "../controllers/ai.controller.js";

const router = Router();

router.post("/evaluate", evaluateProfile);
router.post("/chat", handleAiChat);
router.post("/globalpath/preview", handleGlobalPathPreview);
router.post("/globalpath/send-email", sendGlobalPathEmail);

export default router;
