import os
import json
import time
import fitz  # PyMuPDF
from google import genai
from google.genai import types

client = genai.Client(api_key=os.getenv("GEMINI_API_KEY"))

def extract_text_from_pdf(pdf_file):
    doc = fitz.open(stream=pdf_file.read(), filetype="pdf")
    text = " ".join(page.get_text() for page in doc)
    return text.strip()

def _call_gemini_json(prompt, retries=2):
    for attempt in range(retries + 1):
        try:
            response = client.models.generate_content(
                model="gemini-3.5-flash-lite",
                contents=prompt,
                config=types.GenerateContentConfig(
                    response_mime_type="application/json"
                )
            )
            raw_text = response.text.strip()
            # Strip markdown code fences if the model ever adds them
            if raw_text.startswith("```"):
                raw_text = raw_text.strip("`").removeprefix("json").strip()
            return json.loads(raw_text)
        except Exception as e:
            if attempt < retries:
                time.sleep(1.5)
                continue
            raise e

def analyze_resume_with_ai(resume_text, target_role, job_description):
    prompt = f"""
    You are an expert technical recruiter. Analyze the resume against the job description for the role of {target_role}.
    
    Resume:
    {resume_text[:6000]}
    
    Job Description:
    {job_description[:3000]}
    
    Return ONLY a valid JSON object with these exact keys:
    {{
        "ats_score": <integer between 0 and 100>,
        "matched_skills": [<list of strings>],
        "missing_skills": [<list of strings>],
        "improvement_tips": [<list of 3 actionable tips as strings>],
        "interview_questions": [<list of 5 tailored technical interview questions based on the resume and role>]
    }}
    """
    return _call_gemini_json(prompt)

def evaluate_interview_with_ai(target_role, qa_list):
    prompt = f"""
    You are a strict technical interviewer for a {target_role} position. Grade the candidate's answers honestly from 0 to 10.
    
    Strict Grading Rules:
    - Give 0 if the answer is blank, says "I don't know", is gibberish or placeholder text (like "ok", "yes", "test"), or is completely wrong.
    - Give 1-4 only if the candidate attempts a real technical explanation with partial accuracy.
    - Give 5-7 for a solid, mostly accurate answer.
    - Give 8-10 only for a thorough, accurate, production-ready explanation.
    
    Questions and Answers:
    {json.dumps(qa_list)}
    
    Return ONLY a valid JSON object with these exact keys:
    {{
        "overall_score": <integer between 0 and 100>,
        "evaluated_answers": [
            {{
                "question": "<original question>",
                "user_answer": "<candidate's answer>",
                "score": <integer 0 to 10>,
                "feedback": "<short constructive feedback>",
                "ideal_answer": "<concise strong answer>"
            }}
        ]
    }}
    """
    return _call_gemini_json(prompt)