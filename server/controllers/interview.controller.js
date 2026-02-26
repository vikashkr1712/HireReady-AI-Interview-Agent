import fs from "fs"
import path from "path"
import { fileURLToPath } from "url"
import * as pdfjsLib from "pdfjs-dist/legacy/build/pdf.mjs";
import { askAi } from "../services/openRouter.service.js";
import User from "../models/user.model.js";
import Interview from "../models/interview.model.js";

// Helper: strip markdown code fences and parse JSON safely
const parseJsonSafe = (raw) => {
  let text = raw.trim();
  // Remove <think>...</think> reasoning blocks (DeepSeek R1 etc.)
  text = text.replace(/<think>[\s\S]*?<\/think>/gi, "").trim();
  // Remove ```json ... ``` or ``` ... ``` wrappers
  text = text.replace(/^```[\w]*\n?/i, "").replace(/\n?```$/i, "").trim();
  return JSON.parse(text);
};

// Strip ALL reasoning / wrapper noise from a raw AI text response
const stripNoise = (raw) => {
  let text = raw;
  // Remove <think>...</think> blocks
  text = text.replace(/<think>[\s\S]*?<\/think>/gi, "");
  // Remove <ANT_THINKING>...</ANT_THINKING> blocks (Arcee)
  text = text.replace(/<ANT_THINKING>[\s\S]*?<\/ANT_THINKING>/gi, "");
  // Remove ``` code fences
  text = text.replace(/```[\w]*\n?/gi, "");
  return text;
};

// Returns true if a line looks like an actual interview question
const isQuestion = (line) => {
  if (line.length < 15) return false;
  // Must contain at least 5 words
  if (line.split(/\s+/).length < 5) return false;
  // Reject preamble / meta lines
  if (/^(here are|sure|certainly|below|the following|these are|i (will|have|can|would|should)|note:|please|feel free|let me|as an ai|as a|certainly|of course)/i.test(line)) return false;
  // Accept if ends with ?
  if (line.trim().endsWith("?")) return true;
  // Accept if starts with a question word or interview verb
  if (/^(can|could|would|will|how|what|why|when|where|which|who|tell|describe|explain|walk|give|share|discuss|demonstrate|illustrate|elaborate|have you|do you|did you|are you|were you)/i.test(line)) return true;
  return false;
};

// Helper: clean a question line (strip leading numbers/bullets/labels)
const cleanQuestion = (line) => {
  return line
    .replace(/^(question\s*\d+[:\-.]?\s*)/i, "")
    .replace(/^\d+[.)\-]\s+/, "")
    .replace(/^\d+[.)\-](?=\S)/, "")   // no-space variant: "1.Can you"
    .replace(/^[•\-\*]\s+/, "")
    .trim();
};

export const analyzeResume = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "Resume required" });
    }
    const filepath = req.file.path

    const fileBuffer = await fs.promises.readFile(filepath)
    const uint8Array = new Uint8Array(fileBuffer)

    const pdf = await pdfjsLib.getDocument({ data: uint8Array }).promise;

    let resumeText = "";

    // Extract text from all pages
    for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
      const page = await pdf.getPage(pageNum);
      const content = await page.getTextContent();

      const pageText = content.items.map(item => item.str).join(" ");
      resumeText += pageText + "\n";
    }


    resumeText = resumeText
      .replace(/\s+/g, " ")
      .trim();

    const messages = [
      {
        role: "system",
        content: `
Extract structured data from resume.

Return strictly JSON:

{
  "role": "string",
  "experience": "string",
  "projects": ["project1", "project2"],
  "skills": ["skill1", "skill2"]
}
`
      },
      {
        role: "user",
        content: resumeText
      }
    ];


    const aiResponse = await askAi(messages)

    let parsed;
    try {
      parsed = parseJsonSafe(aiResponse);
    } catch (parseErr) {
      console.error("JSON parse failed. Raw AI response:", aiResponse);
      return res.status(500).json({ message: "AI returned invalid JSON for resume analysis." });
    }

    fs.unlinkSync(filepath)


    res.json({
      role: parsed.role,
      experience: parsed.experience,
      projects: parsed.projects,
      skills: parsed.skills,
      resumeText
    });

  } catch (error) {
    console.error(error);

    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }

    return res.status(500).json({ message: error.message });
  }
};


export const generateQuestion = async (req, res) => {
  try {
    let { role, experience, mode, resumeText, projects, skills } = req.body

    role = role?.trim();
    experience = experience?.trim();
    mode = mode?.trim();

    if (!role || !experience || !mode) {
      return res.status(400).json({ message: "Role, Experience and Mode are required." })
    }

    const user = await User.findById(req.userId)

    if (!user) {
      return res.status(404).json({
        message: "User not found."
      });
    }

    if (user.credits < 50) {
      return res.status(400).json({
        message: "Not enough credits. Minimum 50 required."
      });
    }

    const projectText = Array.isArray(projects) && projects.length
      ? projects.join(", ")
      : "None";

    const skillsText = Array.isArray(skills) && skills.length
      ? skills.join(", ")
      : "None";

    const safeResume = resumeText?.trim() || "None";

    user.credits -= 50;
    await user.save();

    // ═══════════════════════════════════════════
    // ALL MODES — verbal question generation
    // (DSA: asks theory/algorithm/complexity questions verbally)
    // ═══════════════════════════════════════════
    const userPrompt = `
    Role:${role}
    Experience:${experience}
    InterviewMode:${mode}
    Projects:${projectText}
    Skills:${skillsText},
    Resume:${safeResume}
    `;

    if (!userPrompt.trim()) {
      return res.status(400).json({
        message: "Prompt content is empty."
      });
    }

    // Variable question count 11-15, max 3 hard
    const totalQ = Math.floor(Math.random() * 5) + 11; // 11, 12, 13, 14, or 15
    const hardCount = 3;
    const easyCount = 4;
    const mediumCount = totalQ - easyCount - hardCount;

    const difficultyArray = [
      ...Array(easyCount).fill("easy"),
      ...Array(mediumCount).fill("medium"),
      ...Array(hardCount).fill("hard"),
    ];
    const timeLimitArray = [
      ...Array(easyCount).fill(60),
      ...Array(mediumCount).fill(90),
      ...Array(hardCount).fill(120),
    ];

    const messages = [
      {
        role: "system",
        content: `
You are a real human interviewer conducting a professional interview.

Speak in simple, natural English as if you are directly talking to the candidate.

Generate exactly ${totalQ} interview questions.

Strict Rules:
- Each question must contain between 15 and 25 words.
- Each question must be a single complete sentence.
- Do NOT number them.
- Do NOT add explanations.
- Do NOT add extra text before or after.
- One question per line only.
- Keep language simple and conversational.
- Questions must feel practical and realistic.

Difficulty progression (${totalQ} questions):
${difficultyArray.map((d, i) => `Question ${i + 1}  → ${d}`).join('\n')}

Supported interview modes: HR, Technical, DSA, System Design, Frontend, Backend, Full Stack, Cybersecurity, Data Science, DevOps, Mobile, AI Engineer, Database, Managerial, Business.
Make ALL questions specific to the candidate's interviewMode, role, experience, projects, skills, and resume details.
`
      },
      {
        role: "user",
        content: userPrompt
      }
    ];


    const aiResponse = await askAi(messages)

    if (!aiResponse || !aiResponse.trim()) {
           
      return res.status(500).json({
        message: "AI returned empty response."
      });

    }

    const cleanedResponse = stripNoise(aiResponse);

    const questionsArray = cleanedResponse
      .split("\n")
      .map(q => cleanQuestion(q))
      .filter(q => isQuestion(q))
      .slice(0, totalQ);

    // Fallback: if smart filter got too few, relax and take any non-empty line
    const finalQuestions = questionsArray.length >= 3 ? questionsArray : (
      cleanedResponse
        .split("\n")
        .map(q => cleanQuestion(q))
        .filter(q => q.length >= 15 && q.split(/\s+/).length >= 5)
        .filter(q => !/^(here are|sure|certainly|below|the following|these are|i will|i have|note:|please|let me|as an ai)/i.test(q))
        .slice(0, totalQ)
    );

    if (finalQuestions.length === 0) {
      return res.status(500).json({ message: "AI failed to generate questions." });
    }

    const actualTotal = finalQuestions.length;
    // Rebuild difficulty/time arrays to match actual question count
    const actualDiff = [
      ...Array(Math.min(easyCount, actualTotal)).fill("easy"),
      ...Array(Math.max(0, Math.min(mediumCount, actualTotal - easyCount))).fill("medium"),
      ...Array(Math.max(0, actualTotal - easyCount - mediumCount)).fill("hard"),
    ];
    const actualTime = [
      ...Array(Math.min(easyCount, actualTotal)).fill(60),
      ...Array(Math.max(0, Math.min(mediumCount, actualTotal - easyCount))).fill(90),
      ...Array(Math.max(0, actualTotal - easyCount - mediumCount)).fill(120),
    ];

    const interview = await Interview.create({
      userId: user._id,
      role,
      experience,
      mode,
      resumeText: safeResume,
      questions: finalQuestions.map((q, index) => ({
        question: q,
        difficulty: actualDiff[index] ?? "medium",
        timeLimit: actualTime[index] ?? 90,
      }))
    })

    res.json({
      interviewId: interview._id,
      creditsLeft: user.credits,
      userName: user.name,
      mode: interview.mode,
      questions: interview.questions
    });
  } catch (error) {
    return res.status(500).json({message:`failed to create interview ${error}`})
  }
}


export const submitAnswer = async (req, res) => {
  try {
    const { interviewId, questionIndex, answer, timeTaken } = req.body

    const interview = await Interview.findById(interviewId)
    const question = interview.questions[questionIndex]

    // If no answer
    if (!answer) {
      question.score = 0;
      question.feedback = "You did not submit an answer.";
      question.answer = "";

      await interview.save();

      return res.json({
        feedback: question.feedback
      });
    }

    // If time exceeded
    if (timeTaken > question.timeLimit) {
      question.score = 0;
      question.feedback = "Time limit exceeded. Answer not evaluated.";
      question.answer = answer;

      await interview.save();

      return res.json({
        feedback: question.feedback
      });
    }


    const isDSA = interview.mode === 'DSA';

    const systemPrompt = isDSA ? `
You are a DSA interviewer evaluating a candidate's coding solution.

The answer contains the candidate's code and test case results.

Score in these areas (0 to 10):
1. Confidence – Does the approach show understanding of the problem?
2. Communication – Is the code readable, well-structured, and commented?
3. Correctness – Does the code logic seem correct? Consider test case pass rate.

Rules:
- If most test cases passed, correctness should be 7-10.
- If code is blank or not attempted, all scores = 0.
- Penalise brute-force when a better algorithm exists.
- Reward good variable naming and structure.

Calculate: finalScore = average of the three scores (rounded).

Feedback Rules:
- 10 to 15 words only.
- Mention time/space complexity if relevant.
- Keep tone technical and professional.

Return ONLY valid JSON:
{
  "confidence": number,
  "communication": number,
  "correctness": number,
  "finalScore": number,
  "feedback": "short technical feedback"
}
` : `
You are a professional human interviewer evaluating a candidate's answer in a real interview.

Evaluate naturally and fairly, like a real person would.

Score the answer in these areas (0 to 10):

1. Confidence – Does the answer sound clear, confident, and well-presented?
2. Communication – Is the language simple, clear, and easy to understand?
3. Correctness – Is the answer accurate, relevant, and complete?

Rules:
- Be realistic and unbiased.
- Do not give random high scores.
- If the answer is weak, score low.
- If the answer is strong and detailed, score high.
- Consider clarity, structure, and relevance.

Calculate:
finalScore = average of confidence, communication, and correctness (rounded to nearest whole number).

Feedback Rules:
- Write natural human feedback.
- 10 to 15 words only.
- Sound like real interview feedback.
- Can suggest improvement if needed.
- Do NOT repeat the question.
- Do NOT explain scoring.
- Keep tone professional and honest.

Return ONLY valid JSON in this format:

{
  "confidence": number,
  "communication": number,
  "correctness": number,
  "finalScore": number,
  "feedback": "short human feedback"
}
`;

    const messages = [
      { role: "system", content: systemPrompt },
      {
        role: "user",
        content: `Question: ${question.question}\nAnswer: ${answer}`
      }
    ];


    const aiResponse = await askAi(messages)

    let parsed;
    try {
      parsed = parseJsonSafe(aiResponse);
    } catch (parseErr) {
      console.error("submitAnswer JSON parse failed. Raw AI response:", aiResponse);
      return res.status(500).json({ message: "AI returned invalid JSON for evaluation." });
    }

    question.answer = answer;
    question.confidence = parsed.confidence;
    question.communication = parsed.communication;
    question.correctness = parsed.correctness;
    question.score = parsed.finalScore;
    question.feedback = parsed.feedback;
    await interview.save();


    return res.status(200).json({feedback :parsed.feedback})
  } catch (error) {
    return res.status(500).json({message:`failed to submit answer ${error}`})

  }
}


export const finishInterview = async (req,res) => {
  try {
    const {interviewId} = req.body
    const interview = await Interview.findById(interviewId)
    if(!interview){
      return res.status(400).json({message:"failed to find Interview"})
    }

    const totalQuestions = interview.questions.length;

    let totalScore = 0;
    let totalConfidence = 0;
    let totalCommunication = 0;
    let totalCorrectness = 0;

    interview.questions.forEach((q) => {
      totalScore += q.score || 0;
      totalConfidence += q.confidence || 0;
      totalCommunication += q.communication || 0;
      totalCorrectness += q.correctness || 0;
    });

    const finalScore = totalQuestions
      ? totalScore / totalQuestions
      : 0;

    const avgConfidence = totalQuestions
      ? totalConfidence / totalQuestions
      : 0;

    const avgCommunication = totalQuestions
      ? totalCommunication / totalQuestions
      : 0;

    const avgCorrectness = totalQuestions
      ? totalCorrectness / totalQuestions
      : 0;

    interview.finalScore = finalScore;
    interview.status = "completed";

    await interview.save();

    return res.status(200).json({
       finalScore: Number(finalScore.toFixed(1)),
      confidence: Number(avgConfidence.toFixed(1)),
      communication: Number(avgCommunication.toFixed(1)),
      correctness: Number(avgCorrectness.toFixed(1)),
      questionWiseScore: interview.questions.map((q) => ({
        question: q.question,
        score: q.score || 0,
        feedback: q.feedback || "",
        confidence: q.confidence || 0,
        communication: q.communication || 0,
        correctness: q.correctness || 0,
      })),
    })
  } catch (error) {
    return res.status(500).json({message:`failed to finish Interview ${error}`})
  }
}


export const getMyInterviews = async (req,res) => {
  try {
    const interviews = await Interview.find({userId:req.userId})
    .sort({ createdAt: -1 })
    .select("role experience mode finalScore status createdAt");

    return res.status(200).json(interviews)

  } catch (error) {
     return res.status(500).json({message:`failed to find currentUser Interview ${error}`})
  }
}

export const getInterviewReport = async (req,res) => {
  try {
    const interview = await Interview.findById(req.params.id)

    if (!interview) {
      return res.status(404).json({ message: "Interview not found" });
    }


    const totalQuestions = interview.questions.length;

    let totalConfidence = 0;
    let totalCommunication = 0;
    let totalCorrectness = 0;

    interview.questions.forEach((q) => {
      totalConfidence += q.confidence || 0;
      totalCommunication += q.communication || 0;
      totalCorrectness += q.correctness || 0;
    });
    const avgConfidence = totalQuestions
      ? totalConfidence / totalQuestions
      : 0;

    const avgCommunication = totalQuestions
      ? totalCommunication / totalQuestions
      : 0;

    const avgCorrectness = totalQuestions
      ? totalCorrectness / totalQuestions
      : 0;

       return res.json({
      finalScore: interview.finalScore,
      confidence: Number(avgConfidence.toFixed(1)),
      communication: Number(avgCommunication.toFixed(1)),
      correctness: Number(avgCorrectness.toFixed(1)),
      questionWiseScore: interview.questions
    });

  } catch (error) {
    return res.status(500).json({message:`failed to find currentUser Interview report ${error}`})
  }
}




