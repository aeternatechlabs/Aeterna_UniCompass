import type { Request, Response } from "express";
import {
  evaluateStudentProfile,
  generateChatReply,
  generateGlobalPathPreview,
  type ProfileEvaluationInput,
  type ChatHistoryItem,
  type StudentChatContext,
  type GlobalPathInput,
} from "../services/ai.service.js";
import { sendAssistanceEmail } from "../services/email.service.js";

export const evaluateProfile = async (req: Request, res: Response) => {
  try {
    const body = req.body as Partial<ProfileEvaluationInput>;
    const {
      undergraduateCourse,
      targetDestination,
      fieldOfSpecialisation,
      targetBudget,
    } = body;

    if (
      !undergraduateCourse ||
      !targetDestination ||
      !fieldOfSpecialisation ||
      !targetBudget
    ) {
      return res
        .status(400)
        .json({ success: false, message: "All profile fields are required" });
    }

    const data = await evaluateStudentProfile({
      undergraduateCourse,
      targetDestination,
      fieldOfSpecialisation,
      targetBudget,
    });
    return res.status(200).json({ success: true, data });
  } catch (error) {
    console.error("evaluateProfile:", error);
    const message = error instanceof Error ? error.message : "Unknown error";
    return res.status(500).json({
      success: false,
      message: "Failed to evaluate profile",
      error: message,
    });
  }
};

export const handleAiChat = async (req: Request, res: Response) => {
  try {
    const body = req.body as {
      message?: string;
      filters?: StudentChatContext;
      history?: ChatHistoryItem[];
    };
    if (!body.message?.trim()) {
      return res
        .status(400)
        .json({ success: false, message: "message is required" });
    }

    const history = Array.isArray(body.history)
      ? body.history.filter(
          (item) =>
            item &&
            (item.sender === "ai" || item.sender === "user") &&
            typeof item.text === "string",
        )
      : [];

    const reply = await generateChatReply(
      body.message.trim(),
      body.filters,
      history,
    );
    return res.status(200).json({ success: true, reply });
  } catch (error) {
    console.error("handleAiChat:", error);
    const message = error instanceof Error ? error.message : "Unknown error";
    return res.status(500).json({
      success: false,
      message: "AI chat service failed",
      error: message,
    });
  }
};

export const handleGlobalPathPreview = async (req: Request, res: Response) => {
  try {
    const body = req.body as Partial<GlobalPathInput>;

    const { education, field, budget, destination } = body;

    if (
      !education?.trim() ||
      !field?.trim() ||
      !budget?.trim() ||
      !destination?.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "All four student profile filters are required",
      });
    }

    const data = await generateGlobalPathPreview({
      education: education.trim(),
      field: field.trim(),
      budget: budget.trim(),
      destination: destination.trim(),
    });

    return res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    console.error("handleGlobalPathPreview:", error);

    const message = error instanceof Error ? error.message : "Unknown error";

    return res.status(500).json({
      success: false,
      message: "Failed to generate GlobalPath preview",
      error: message,
    });
  }
};

export const sendGlobalPathEmail = async (req: Request, res: Response) => {
  try {
    const body = req.body as {
      email?: string;
      filters?: Record<string, unknown>;
      preview?: Record<string, unknown>;
    };

    if (!body.email?.trim()) {
      return res
        .status(400)
        .json({ success: false, message: "Email address is required" });
    }

    const emailRegex = /^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$/;
    if (!emailRegex.test(body.email.trim())) {
      return res
        .status(400)
        .json({ success: false, message: "Please enter a valid email address" });
    }

    const messageBody = Object.entries(body.preview ?? {})
      .map(([key, value]) => `${key}: ${value}`)
      .join("\n");

    const data: any = {
      type: "Student Support",
      fullName: "Student",
      email: body.email.trim(),
      subject: "GlobalPath discovery preview",
      message: `Your GlobalPath discovery preview details:\n\n${messageBody}`,
    };

    if (body.filters?.destination) {
      data.preferredLocation = String(body.filters.destination);
    }
    if (body.filters?.education) {
      data.category = String(body.filters.education);
    }
    if (body.filters?.field) {
      data.course = String(body.filters.field);
    }

    await sendAssistanceEmail(data);

    return res.status(200).json({ success: true, message: "Preview sent successfully" });
  } catch (error) {
    console.error("sendGlobalPathEmail:", error);
    const message = error instanceof Error ? error.message : "Unknown error";
    return res.status(500).json({
      success: false,
      message: "Failed to send preview email",
      error: message,
    });
  }
};
