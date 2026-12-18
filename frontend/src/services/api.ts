
import axios from "axios";

// ==========================================
// API CONFIGURATION
// ==========================================

const API = axios.create({
  baseURL: "http://127.0.0.1:8000",
  timeout: 600000, // 10 minutes
});

// ==========================================
// REQUEST AND RESPONSE TYPES
// ==========================================

// Learning Plan

export interface LearningRequest {
  career_goal: string;
  experience: string;
  skills: string;
  duration: number;
}

export interface LearningResponse {
  message: string;
  learning_plan: string;
}

// PDF

export interface PDFRequest {
  learning_plan: string;
  career_goal: string;
  duration: number;
  experience: string;
}

// AI Assistant

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

export interface AssistantRequest {
  question: string;
  conversation_history: ChatMessage[];
  learning_context: string;
}

export interface AssistantResponse {
  answer: string;
}

// Daily Learning Lessons

export interface DailyLessonRequest {
  career_goal: string;
  day: number;
  topic: string;
  learning_context: string;
}

export interface DailyLessonResponse {
  lesson: string;
}

// ==========================================
// GENERATE LEARNING PLAN
// ==========================================

export async function generateLearningPlan(
  data: LearningRequest
): Promise<LearningResponse> {
  const response = await API.post<LearningResponse>(
    "/generate-plan",
    data
  );

  return response.data;
}

// ==========================================
// DOWNLOAD LEARNING PLAN AS PDF
// ==========================================

export async function downloadLearningPlanPDF(
  data: PDFRequest
): Promise<void> {
  if (!data.learning_plan.trim()) {
    throw new Error("Learning plan is empty.");
  }

  try {
    const response = await API.post<Blob>(
      "/generate-pdf",
      data,
      {
        responseType: "blob",
      }
    );

    // Validate PDF response

    if (
      !(response.data instanceof Blob) ||
      response.data.size === 0 ||
      response.data.type !== "application/pdf"
    ) {
      throw new Error("Server did not return a valid PDF.");
    }

    // Create PDF Blob

    const pdfBlob = new Blob([response.data], {
      type: "application/pdf",
    });

    // Create download URL

    const url = window.URL.createObjectURL(pdfBlob);

    // Create download link

    const link = document.createElement("a");
    link.href = url;
    link.download = "learning-roadmap.pdf";

    document.body.appendChild(link);
    link.click();
    link.remove();

    // Release browser memory

    window.setTimeout(() => {
      window.URL.revokeObjectURL(url);
    }, 1000);

  } catch (error) {
    console.error("PDF Download Error:", error);

    if (axios.isAxiosError(error)) {
      if (error.response) {
        const responseData = error.response.data;

        if (responseData instanceof Blob) {
          const errorText = await responseData.text();

          let errorMessage = errorText;

          try {
            const errorData = JSON.parse(errorText);
            errorMessage =
              errorData.detail || "PDF generation failed.";
          } catch (parseError) {
            if (!(parseError instanceof SyntaxError)) {
              throw parseError;
            }
          }

          throw new Error(errorMessage, {
            cause: error,
          });
        }

        throw new Error("PDF generation failed.", {
          cause: error,
        });
      }

      throw new Error(
        "Unable to connect to the backend server.",
        {
          cause: error,
        }
      );
    }

    throw error;
  }
}

// ==========================================
// AI LEARNING ASSISTANT
// ==========================================

export async function askAssistant(
  data: AssistantRequest
): Promise<AssistantResponse> {
  const response = await API.post<AssistantResponse>(
    "/ask-assistant",
    data
  );

  return response.data;
}

// ==========================================
// GENERATE DAILY LEARNING LESSON
// ==========================================

export async function generateDailyLesson(
  data: DailyLessonRequest
): Promise<DailyLessonResponse> {
  const response = await API.post<DailyLessonResponse>(
    "/generate-lesson",
    data
  );

  return response.data;
}
