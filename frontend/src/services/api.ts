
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


// ==========================================
// WEEKLY QUIZ
// ==========================================

export interface QuizRequest {
  career_goal: string;
  topic: string;
  number_of_questions: number;
}

export interface QuizQuestion {
  question: string;
  options: {
    A: string;
    B: string;
    C: string;
    D: string;
  };
}

export interface QuizResponse {
  quiz_id: string;
  questions: QuizQuestion[];
}

export interface QuizSubmitRequest {
  quiz_id: string;
  answers: Record<number, "A" | "B" | "C" | "D">;
}

export interface QuestionResult {
  question: string;
  selected_answer: string | null;
  correct_answer: string;
  is_correct: boolean;
  explanation: string;
}

export interface QuizResultResponse {
  score: number;
  total_questions: number;
  percentage: number;
  results: QuestionResult[];
}

// ==========================================
// GENERATE WEEKLY QUIZ
// ==========================================

export async function generateQuiz(
  data: QuizRequest
): Promise<QuizResponse> {
  const response = await API.post<QuizResponse>(
    "/generate-quiz",
    data
  );

  return response.data;
}


// ==========================================
// SUBMIT WEEKLY QUIZ
// ==========================================

export async function submitQuiz(
  data: QuizSubmitRequest
): Promise<QuizResultResponse> {
  const response = await API.post<QuizResultResponse>(
    "/submit-quiz",
    data
  );

  return response.data;
}


// ==========================================
// AI MOCK INTERVIEW TYPES
// ==========================================

export interface InterviewRequest {
  career_goal: string;
  topic: string;
  experience: string;
  number_of_questions: number;
}

export interface InterviewQuestion {
  question_id: number;
  question: string;
}

export interface InterviewResponse {
  message: string;
  interview_id: string;
  questions: InterviewQuestion[];
}

export interface InterviewAnswer {
  question_id: number;
  answer: string;
}

export interface SubmitInterviewRequest {
  interview_id: string;
  answers: InterviewAnswer[];
}

export interface InterviewResult {
  question_id: number;
  question: string;
  selected_answer: string;
  score: number;
  strengths: string;
  improvements: string;
  suggested_answer: string;
}

export interface InterviewEvaluationResponse {
  message: string;
  interview_id: string;
  career_goal: string;
  topic: string;
  score: number;
  total_questions: number;
  percentage: number;
  results: InterviewResult[];
}

// ==========================================
// AI MOCK INTERVIEW API FUNCTIONS
// ==========================================

export const generateInterview = async (
  data: InterviewRequest
): Promise<InterviewResponse> => {
  const response = await API.post("/generate-interview", data);
  return response.data;
};

export const submitInterview = async (
  data: SubmitInterviewRequest
): Promise<InterviewEvaluationResponse> => {
  const response = await API.post("/submit-interview", data);
  return response.data;
};

