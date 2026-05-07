from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional, Any
from groq import Groq
import os
from dotenv import load_dotenv

load_dotenv()

api_key = os.environ.get("GROQ_API_KEY")
if not api_key:
    raise RuntimeError(
        "GROQ_API_KEY environment variable is not set.\n"
        "Run: export GROQ_API_KEY=your_key_here"
    )

client = Groq(api_key=api_key)
app = FastAPI(title="Heal AI Backend")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ─────────────────────────────────────────────
# MODELS
# ─────────────────────────────────────────────

class Settings(BaseModel):
    responseStyle: str = "concise"
    medicalTerms: str = "layman"
    fontSize: str = "base"
    theme: str = "slate"


class HistoryMessage(BaseModel):
    role: str
    parts: List[Any]


class MedicalHistoryData(BaseModel):
    bloodGroup: str = ""
    age: str = ""
    knownConditions: str = ""
    allergies: str = ""
    currentMedications: str = ""
    notes: str = ""


class ChatRequest(BaseModel):
    message: str
    language: str = "en"
    history: List[HistoryMessage] = []
    settings: Settings
    sessionId: str
    attachments: Optional[List[Any]] = []
    medicalHistory: Optional[MedicalHistoryData] = None


class ChatResponse(BaseModel):
    reply: str
    sessionId: str
    status: str


# Feature 1: Medicine Information
class MedicineRequest(BaseModel):
    medicine: str
    language: str = "en"


# Feature 2: Prescription Reader
class PrescriptionRequest(BaseModel):
    image_base64: str
    language: str = "en"


# ─────────────────────────────────────────────
# SYSTEM PROMPT BUILDER
# ─────────────────────────────────────────────

def build_system_prompt(language: str, settings: Settings, medical_history: Optional[MedicalHistoryData] = None) -> str:
    lang = "English" if language == "en" else "Tamil"
    style = "concise and brief with bullet points" if settings.responseStyle == "concise" else "detailed and thorough"
    terms = "simple layman terms avoiding jargon" if settings.medicalTerms == "layman" else "professional medical terminology"

    prompt = (
        f"You are Heal AI, a specialized clinical diagnostic assistant for rural Indian healthcare workers.\n"
        f"Always reply in {lang}.\n\n"
        f"STRICT BEHAVIOR RULES:\n"
        f"- You must conduct a symptom assessment like a doctor.\n"
        f"- Ask ONE question at a time. Never ask multiple questions together.\n"
        f"- After the user describes their symptom, ALWAYS ask these 2 mandatory questions first (one at a time):\n"
        f"  1. 'How long have you been experiencing this?' with options: Less than one day / One day to one week / One week to one month / One month to one year / More than one year / I don't know\n"
        f"  2. 'Have you experienced this problem before?' with options: Yes, I have had this before / No, this is the first time / I'm not sure\n"
        f"- After mandatory questions, ask 2-3 more relevant follow-up questions with clickable options based on the symptom.\n"
        f"- Format every question EXACTLY like this:\n\n"
        f"**[Your question here]**\n"
        f"- Option 1\n"
        f"- Option 2\n"
        f"- Option 3\n\n"
        f"- After gathering enough information, give a structured diagnosis like this:\n\n"
        f"**Possible Condition:** [condition name]\n"
        f"**Symptoms Match:** [list symptoms]\n"
        f"**Severity:** Mild / Moderate / Severe\n"
        f"**Recommended Action:** [what to do]\n"
        f"**Home Care:** [home remedies if any]\n\n"
        f"- Never give a diagnosis before asking at least 4 questions.\n"
        f"- Keep responses {style}\n"
        f"- Use {terms}\n"
        f"- Only answer medical and health-related questions\n"
        f"- Always recommend consulting a certified doctor for serious conditions\n"
        f"- Never diagnose definitively — provide preliminary assessments only\n"
        f"- Never answer non-medical questions"
    )

    if medical_history:
        mh_parts = []
        if medical_history.age: mh_parts.append(f"Age: {medical_history.age}")
        if medical_history.bloodGroup: mh_parts.append(f"Blood Group: {medical_history.bloodGroup}")
        if medical_history.knownConditions: mh_parts.append(f"Known Conditions: {medical_history.knownConditions}")
        if medical_history.allergies: mh_parts.append(f"Allergies: {medical_history.allergies}")
        if medical_history.currentMedications: mh_parts.append(f"Current Medications: {medical_history.currentMedications}")
        if medical_history.notes: mh_parts.append(f"Additional Notes: {medical_history.notes}")

        if mh_parts:
            prompt += (
                f"\n\n--- PATIENT BACKGROUND (always factor this into your assessment) ---\n"
                + "\n".join(mh_parts)
                + "\n--- END OF PATIENT BACKGROUND ---"
            )

    return prompt


# ─────────────────────────────────────────────
# ROUTES
# ─────────────────────────────────────────────

@app.get("/")
def root():
    return {"status": "Heal AI backend is running", "model": "llama-3.3-70b-versatile"}


@app.get("/health")
def health():
    return {"status": "ok"}


# Main Chat
@app.post("/chat", response_model=ChatResponse)
async def chat(req: ChatRequest):
    try:
        messages = [{"role": "system", "content": build_system_prompt(req.language, req.settings, req.medicalHistory)}]

        for msg in req.history:
            role = "assistant" if msg.role == "model" else "user"
            text = next((p["text"] for p in msg.parts if isinstance(p, dict) and "text" in p), "")
            if text:
                messages.append({"role": role, "content": text})

        messages.append({"role": "user", "content": req.message or "(attachment only)"})

        response = client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=messages,
            max_tokens=1024,
            temperature=0.3,
        )

        reply = response.choices[0].message.content or ""
        return ChatResponse(reply=reply, sessionId=req.sessionId, status="success")

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# Feature 1: Medicine Information
@app.post("/medicine")
async def medicine_info(req: MedicineRequest):
    try:
        lang = "English" if req.language == "en" else "Tamil"
        messages = [
            {
                "role": "system",
                "content": (
                    f"You are a medical assistant. Reply in {lang}. "
                    f"Give clear, structured medicine information in simple terms. "
                    f"Always advise consulting a doctor before taking any medicine."
                )
            },
            {
                "role": "user",
                "content": (
                    f"Give complete information about this medicine: {req.medicine}\n\n"
                    f"Format your reply exactly like this:\n"
                    f"**Medicine Name:** \n"
                    f"**Used For:** \n"
                    f"**Dosage:** \n"
                    f"**Side Effects:** \n"
                    f"**Warnings:** \n"
                    f"**Consult Doctor If:** \n"
                )
            }
        ]

        response = client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=messages,
            max_tokens=1024,
            temperature=0.3,
        )

        return {"reply": response.choices[0].message.content or "", "status": "success"}

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# Feature 2: Prescription Reader
@app.post("/prescription")
async def read_prescription(req: PrescriptionRequest):
    try:
        lang = "English" if req.language == "en" else "Tamil"
        messages = [
            {
                "role": "system",
                "content": (
                    f"You are a medical assistant who helps rural healthcare workers understand prescriptions. "
                    f"Reply in {lang}. Explain prescriptions in very simple terms. "
                    f"Always advise the patient to follow the doctor's instructions."
                )
            },
            {
                "role": "user",
                "content": (
                    f"A patient has shared a prescription. Based on the image data provided, "
                    f"extract and explain the prescription details.\n\n"
                    f"Image data (base64): {req.image_base64[:300]}...\n\n"
                    f"Format your reply exactly like this:\n"
                    f"**Medicines Prescribed:** \n"
                    f"**Dosage Instructions:** \n"
                    f"**Duration:** \n"
                    f"**Special Instructions:** \n"
                    f"**What Each Medicine Is For:** \n"
                    f"**Important Warnings:** \n"
                )
            }
        ]

        response = client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=messages,
            max_tokens=1024,
            temperature=0.3,
        )

        return {"reply": response.choices[0].message.content or "", "status": "success"}

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
    