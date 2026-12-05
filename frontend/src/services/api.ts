
import axios from "axios";

const API = axios.create({
  baseURL: "http://127.0.0.1:8000",
});

export interface LearningRequest {
  career_goal: string;
  experience: string;
  skills: string;
  duration: number;
}

export async function generateLearningPlan(data: LearningRequest) {
  const response = await API.post("/generate-plan", data);

  return response.data;
}
