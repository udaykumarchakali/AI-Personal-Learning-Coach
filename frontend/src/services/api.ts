
import axios from "axios";

// ==========================================
// 1. AXIOS INSTANCE
// ==========================================

const API = axios.create({
  baseURL: "http://127.0.0.1:8000",
  timeout: 600000,
  headers: {
    "Content-Type": "application/json",
  },
});

// ==========================================
// 2. LEARNING ROADMAP
// ==========================================

export interface LearningPlanRequest {
  career_goal: string;
  experience: string;
  skills: string[];
  duration: number;
}

export interface LearningPlanResponse {
  message: string;
  learning_plan: string;
}

export const generateLearningPlan = async (
  data: LearningPlanRequest
): Promise<LearningPlanResponse> => {
  const response = await API.post<LearningPlanResponse>(
    "/generate-plan",
    data
  );
  return response.data;
};

// ==========================================
// 3. PDF GENERATION
// ==========================================

export const generatePDF = async (
  learningPlan: string
): Promise<Blob> => {
  const response = await API.post(
    "/generate-pdf",
    { learning_plan: learningPlan },
    { responseType: "blob" }
  );

  return response.data;
};

// Download Learning Plan PDF
export const downloadLearningPlanPDF = async (
  learningPlan: string
): Promise<void> => {
  const pdfBlob = await generatePDF(learningPlan);

  const pdfUrl = window.URL.createObjectURL(pdfBlob);

  const link = document.createElement("a");
  link.href = pdfUrl;
  link.download = "AI-Learning-Roadmap.pdf";

  document.body.appendChild(link);
  link.click();

  document.body.removeChild(link);
  window.URL.revokeObjectURL(pdfUrl);
};

// ==========================================
// 4. AI LEARNING ASSISTANT
// ==========================================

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

export const askAssistant = async (
  data: AssistantRequest
): Promise<AssistantResponse> => {
  const response = await API.post<AssistantResponse>(
    "/ask-assistant",
    data
  );
  return response.data;
};

// ==========================================
// 5. DAILY LESSONS
// ==========================================

export interface DailyLessonRequest {
  career_goal: string;
  day: number;
  topic: string;
  learning_context: string;
}

export interface DailyLessonResponse {
  message: string;
  lesson: string;
}

export const generateDailyLesson = async (
  data: DailyLessonRequest
): Promise<DailyLessonResponse> => {
  const response = await API.post<DailyLessonResponse>(
    "/generate-lesson",
    data
  );
  return response.data;
};

// ==========================================
// 6. WEEKLY QUIZ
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

export interface SubmitQuizRequest {
  quiz_id: string;
  answers: Record<number, "A" | "B" | "C" | "D">;
}

export interface QuizQuestionResult {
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
  results: QuizQuestionResult[];
}

export const generateQuiz = async (
  data: QuizRequest
): Promise<QuizResponse> => {
  const response = await API.post<QuizResponse>(
    "/generate-quiz",
    data
  );
  return response.data;
};

export const submitQuiz = async (
  data: SubmitQuizRequest
): Promise<QuizResultResponse> => {
  const response = await API.post<QuizResultResponse>(
    "/submit-quiz",
    data
  );
  return response.data;
};

// ==========================================
// 7. AI MOCK INTERVIEW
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
  career_goal: string;
  topic: string;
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

export interface InterviewQuestionResult {
  question_id: number;
  question: string;

  // Selected answer provided by the user
  selected_answer: string;

  // Score for this question
  score: number;

  // Feedback and evaluation
  feedback?: string;
  strengths: string[];
  improvements: string[];

  // Suggested ideal answer, if returned by backend
  suggested_answer?: string;
}

export interface InterviewResultResponse {
  message: string;
  interview_id: string;
  career_goal: string;
  topic: string;
  score: number;
  total_questions: number;
  percentage: number;
  results: InterviewQuestionResult[];
}

export const generateInterview = async (
  data: InterviewRequest
): Promise<InterviewResponse> => {
  const response = await API.post<InterviewResponse>(
    "/generate-interview",
    data
  );
  return response.data;
};

export const submitInterview = async (
  data: SubmitInterviewRequest
): Promise<InterviewResultResponse> => {
  const response = await API.post<InterviewResultResponse>(
    "/submit-interview",
    data
  );
  return response.data;
};

// ==========================================
// 8. USER PROGRESS TRACKING
// ==========================================

export interface ProgressActivity {
  id: number;
  activity_type: "lesson" | "quiz" | "interview";
  title: string;
  score: number | null;
  total: number | null;
  percentage: number | null;
  created_at: string;
}

export interface ProgressResponse {
  total_lessons_completed: number;
  total_quizzes_attempted: number;
  average_quiz_percentage: number;
  total_interviews_completed: number;
  average_interview_percentage: number;
  recent_activities: ProgressActivity[];
}

export interface LessonProgressRequest {
  topic: string;
}

export interface AssessmentProgressRequest {
  title: string;
  score: number;
  total: number;
  percentage: number;
}

export interface ProgressSaveResponse {
  message: string;
}

// Get all progress
export const getProgress = async (): Promise<ProgressResponse> => {
  const response = await API.get<ProgressResponse>("/progress");
  return response.data;
};

// Save completed lesson
export const saveLessonProgress = async (
  topic: string
): Promise<ProgressSaveResponse> => {
  const response = await API.post<ProgressSaveResponse>(
    "/progress/lesson-completed",
    { topic } satisfies LessonProgressRequest
  );
  return response.data;
};

// Save completed quiz
export const saveQuizProgress = async (
  title: string,
  score: number,
  total: number,
  percentage: number
): Promise<ProgressSaveResponse> => {
  const data: AssessmentProgressRequest = {
    title,
    score,
    total,
    percentage,
  };

  const response = await API.post<ProgressSaveResponse>(
    "/progress/quiz-completed",
    data
  );

  return response.data;
};

// Save completed interview
export const saveInterviewProgress = async (
  title: string,
  score: number,
  total: number,
  percentage: number
): Promise<ProgressSaveResponse> => {
  const data: AssessmentProgressRequest = {
    title,
    score,
    total,
    percentage,
  };

  const response = await API.post<ProgressSaveResponse>(
    "/progress/interview-completed",
    data
  );

  return response.data;
};

// ==========================================
// 9. AXIOS ERROR HANDLING
// ==========================================

API.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error(
      "API Error:",
      error.response?.data || error.message
    );

    return Promise.reject(error);
  }
);
