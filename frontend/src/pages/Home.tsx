import { useState } from "react";
import "./Home.css";
import { generateLearningPlan } from "../services/api";
import type { LearningRequest } from "../services/api";

function Home(){
    const[careerGoal, setCareerGoal]=useState("");
    const[experience,setExperience]=useState("Beginner");
    const[skills,setSkills]=useState("");
    const[duration,setDuration]=useState("30");

    const [result, setResult] = useState<any>(null);
    const [loading, setLoading] = useState(false);



async function handleSubmit() {
  try {
    setLoading(true);
    setResult(null);

    const data: LearningRequest = {
      career_goal: careerGoal,
      experience: experience,
      skills: skills,
      duration: Number(duration),
    };

    const response = await generateLearningPlan(data);

    setResult(response);

  } catch (error) {
    console.error("API Error:", error);
    setResult({ error: "Unable to connect to backend!" });
  } finally {
    setLoading(false);
  }
}



    return (
        <div className="home-container">
            <h1>Create Your Learning Plan</h1>
            <p>Tell us about your career goal.</p>

            <form
            onSubmit={(e)=>{
                e.preventDefault();
                handleSubmit();
            }}>
                <div className="from-group">
                <label>Career Goal</label>
                <input
                type="text"
                
                placeholder="Example: AI Engineer"
                value={careerGoal}
                onChange={(e)=>setCareerGoal(e.target.value)}
                required
                />
               </div>
                <br/><br/>
                <div className="from-group">
                <label>Experience Level</label>
                <select
                value={experience}
                onChange={(e) => setExperience(e.target.value)}
                >
                <option>Beginner</option>
                <option>Intermediate</option>
                <option>Advanced</option>
                </select>
                </div>
               <br/><br/>
               
               <label>Current Skills</label>
               <input
               type="text"
               placeholder="Python, React, LangChain"
               value={skills}
               onChange={(e) => setSkills(e.target.value)}
                />
               <br /><br /> 
               <div className="from-group">
                <label>Learning Duration (Days)</label>
                <input
                type="number"
                min="1"
                max="365"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                required
                />

               {loading && <p>Sending your request...</p>}

                {result && (
                <div className="result-section">
               <h2>Backend Response</h2>

                <p><strong>Message:</strong> {result.message}</p>
                <p><strong>Career Goal:</strong> {result.career_goal}</p>
               <p><strong>Experience:</strong> {result.experience}</p>
               <p><strong>Skills:</strong> {result.skills}</p>
               <p><strong>Duration:</strong> {result.duration} days</p>
              </div>
              )}

              </div>
             <br /><br />
             <button type="submit">Generate Learning Plan</button>
            </form>
        </div>
    );
}


export default Home;