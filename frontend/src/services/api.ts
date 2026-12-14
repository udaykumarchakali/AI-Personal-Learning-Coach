
import axios from "axios";

const API = axios.create({
  baseURL: "http://127.0.0.1:8000",
});

// Learning plan request
export interface LearningRequest {
  career_goal: string;
  experience: string;
  skills: string;
  duration: number;
}

// PDF request
export interface PDFRequest {
  learning_plan: string;
  career_goal: string;
  duration: number;
  experience: string;
}

// Generate learning plan
export async function generateLearningPlan(
  data: LearningRequest
) {
  const response = await API.post("/generate-plan", data);
  return response.data;
}

// Download learning plan as PDF
export async function downloadLearningPlanPDF(
  data: PDFRequest
): Promise<void> {
  const response = await API.post("/generate-pdf", data, {
    responseType: "blob",
  });

  const pdfBlob = new Blob([response.data], {
    type: "application/pdf",
  });

  const url = window.URL.createObjectURL(pdfBlob);

  const link = document.createElement("a");
  link.href = url;
  link.download = "learning-roadmap.pdf";

  document.body.appendChild(link);
  link.click();
  link.remove();

  window.setTimeout(() => {
    window.URL.revokeObjectURL(url);
  }, 1000);
}
