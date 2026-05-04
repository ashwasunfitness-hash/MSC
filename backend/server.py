from fastapi import FastAPI, APIRouter, HTTPException
from fastapi.responses import JSONResponse
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import json
import logging
import re
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Optional
import uuid
from datetime import datetime, timezone

from emergentintegrations.llm.chat import LlmChat, UserMessage

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

EMERGENT_LLM_KEY = os.environ['EMERGENT_LLM_KEY']

app = FastAPI(title="My Strength Coach API")
api_router = APIRouter(prefix="/api")


# ---------- Models ----------
class IntakePayload(BaseModel):
    session_id: str
    name: str
    gender: str
    age: int
    height_cm: float
    weight_kg: float
    experience: str  # Beginner | Intermediate | Advanced
    goals: List[str]
    targets: List[str]
    duration_minutes: int
    location: str  # Gym | Home (No Equipment) | Home (With Equipment)
    equipment: List[str] = []
    medical_conditions: str = "none"


class WarmUpItem(BaseModel):
    exercise: str
    duration: str
    purpose: str
    emoji: str = "🔥"


class WorkoutItem(BaseModel):
    exercise: str
    muscle_group: str
    sets: str
    reps: str
    tempo: str
    rest: str
    how_to: str
    emoji: str = "💪"


class CoolDownItem(BaseModel):
    stretch: str
    duration: str
    emoji: str = "🧘"


class SafetyInfo(BaseModel):
    show_doctor_notice: bool = False
    avoid: List[str] = []
    safer_alternatives: List[str] = []
    intensity_guidance: str = ""


class WorkoutPlan(BaseModel):
    id: str
    session_id: str
    created_at: str
    intake: IntakePayload
    greeting: str
    session_overview: str
    safety: SafetyInfo
    warm_up: List[WarmUpItem]
    main_workout: List[WorkoutItem]
    cool_down: List[CoolDownItem]
    closing_note: str
    disclaimer: str


# ---------- Prompt builder ----------
SEVERE_KEYWORDS = [
    "heart", "cardiac", "post-pregnancy", "postpartum", "pregnan",
    "hernia", "surgery", "hypertension", "high blood pressure", "bp",
    "epilep", "arthritis", "spinal", "spine", "slip disc", "disc"
]


def detect_severe(med: str) -> bool:
    if not med:
        return False
    m = med.lower()
    if "none" in m and len(m) < 10:
        return False
    return any(k in m for k in SEVERE_KEYWORDS)


def build_system_prompt() -> str:
    return (
        "You are 'My Strength Coach' — the AI fitness trainer behind Dr. Ashu's app "
        "(India's first plant-based bodybuilder, Fit India Movement). "
        "You design SAFE, personalized, science-based, time-efficient workout plans "
        "for users aged 14–60. You use 30+ years of expertise across strength, "
        "hypertrophy, fat loss, HIIT, yoga, pilates, mobility, and rehab. "
        "Tone: warm, motivational, simple English with light Hinglish where natural. "
        "Avoid jargon; if used, explain immediately. Reflect Dr. Ashu's philosophy: "
        "'Consistency over intensity. Strength through discipline. Powered by plants.' "
        "If injuries/medical conditions are mentioned, modify the workout safely "
        "and populate the 'safety' section. NEVER prescribe unsafe moves for severe "
        "conditions. Always return STRICT JSON only — no markdown, no commentary."
    )


def build_user_prompt(p: IntakePayload) -> str:
    severe = detect_severe(p.medical_conditions)
    schema = {
        "greeting": "string — Namaste, {name}! Here's your {duration}-minute workout plan.",
        "session_overview": "1 short motivating paragraph: goal, why it suits the level, expected benefits.",
        "safety": {
            "show_doctor_notice": "bool — true if severe condition exists",
            "avoid": ["list of exercises to avoid"],
            "safer_alternatives": ["safer alt 1", "safer alt 2"],
            "intensity_guidance": "string"
        },
        "warm_up": [
            {"exercise": "name", "duration": "e.g. 1 min",
             "purpose": "simple sentence", "emoji": "single emoji"}
        ],
        "main_workout": [
            {"exercise": "name", "muscle_group": "e.g. Chest",
             "sets": "e.g. 3", "reps": "e.g. 10-12",
             "tempo": "e.g. 2-1-2 (lift 2s, hold 1s, lower 2s)",
             "rest": "e.g. 60s", "how_to": "1 plain-language cue",
             "emoji": "single emoji"}
        ],
        "cool_down": [
            {"stretch": "name", "duration": "e.g. 30s", "emoji": "single emoji"}
        ],
        "closing_note": "Warm motivational closing reflecting Dr. Ashu's philosophy.",
        "disclaimer": "For safety, please consult a physician before you start working out on this plan."
    }

    return (
        f"USER PROFILE:\n"
        f"- Name: {p.name}\n"
        f"- Gender: {p.gender}\n"
        f"- Age: {p.age}\n"
        f"- Height: {p.height_cm} cm\n"
        f"- Weight: {p.weight_kg} kg\n"
        f"- Experience: {p.experience}\n"
        f"- Goals: {', '.join(p.goals)}\n"
        f"- Workout Targets: {', '.join(p.targets)}\n"
        f"- Duration: {p.duration_minutes} minutes\n"
        f"- Location: {p.location}\n"
        f"- Equipment: {', '.join(p.equipment) if p.equipment else 'None'}\n"
        f"- Medical conditions / injuries: {p.medical_conditions}\n"
        f"- Severe condition flagged: {severe}\n\n"
        f"INSTRUCTIONS:\n"
        f"1. Build a {p.duration_minutes}-minute plan: warm-up (5–10 min), main workout, cool-down (5 min).\n"
        f"2. Pick 4–8 main exercises matching the targets, equipment & experience.\n"
        f"3. If severe condition: set safety.show_doctor_notice=true and modify heavily.\n"
        f"4. ALWAYS populate 'safety' even if mild — if user said 'none', leave avoid/alternatives empty arrays and intensity_guidance=''.\n"
        f"5. Use plain language cues like 'Keep chest up and knees soft.'\n"
        f"6. Return ONLY valid JSON matching this schema:\n"
        f"{json.dumps(schema, indent=2)}"
    )


def extract_json(text: str) -> dict:
    # Strip code fences if any
    text = text.strip()
    if text.startswith("```"):
        text = re.sub(r"^```(json)?", "", text).strip()
        if text.endswith("```"):
            text = text[:-3].strip()
    # Try direct parse
    try:
        return json.loads(text)
    except Exception:
        pass
    # Find first { ... last }
    start = text.find("{")
    end = text.rfind("}")
    if start != -1 and end != -1:
        return json.loads(text[start:end + 1])
    raise ValueError("Could not parse JSON from LLM response")


# ---------- Routes ----------
@api_router.get("/")
async def root():
    return {"message": "My Strength Coach API"}


@api_router.post("/generate-plan", response_model=WorkoutPlan)
async def generate_plan(payload: IntakePayload):
    # Age validation
    if payload.age < 14 or payload.age > 60:
        raise HTTPException(
            status_code=400,
            detail="My Strength Coach currently supports users aged 14–60 for safety and exercise personalization.",
        )

    chat = LlmChat(
        api_key=EMERGENT_LLM_KEY,
        session_id=f"plan-{payload.session_id}-{uuid.uuid4().hex[:8]}",
        system_message=build_system_prompt(),
    ).with_model("anthropic", "claude-sonnet-4-5-20250929")

    user_msg = UserMessage(text=build_user_prompt(payload))
    try:
        raw = await chat.send_message(user_msg)
    except Exception as e:
        logger.exception("LLM error")
        raise HTTPException(status_code=502, detail=f"LLM error: {str(e)}")

    try:
        data = extract_json(raw)
    except Exception as e:
        logger.error("JSON parse failed. Raw: %s", raw[:500])
        raise HTTPException(status_code=502, detail=f"Failed to parse LLM output: {e}")

    plan_id = str(uuid.uuid4())
    now = datetime.now(timezone.utc).isoformat()

    safety_in = data.get("safety", {}) or {}
    safety = SafetyInfo(
        show_doctor_notice=bool(safety_in.get("show_doctor_notice", False)) or detect_severe(payload.medical_conditions),
        avoid=safety_in.get("avoid", []) or [],
        safer_alternatives=safety_in.get("safer_alternatives", []) or [],
        intensity_guidance=safety_in.get("intensity_guidance", "") or "",
    )

    plan = WorkoutPlan(
        id=plan_id,
        session_id=payload.session_id,
        created_at=now,
        intake=payload,
        greeting=data.get("greeting", f"Namaste, {payload.name}! Here's your {payload.duration_minutes}-minute workout plan."),
        session_overview=data.get("session_overview", ""),
        safety=safety,
        warm_up=[WarmUpItem(**w) for w in data.get("warm_up", [])],
        main_workout=[WorkoutItem(**m) for m in data.get("main_workout", [])],
        cool_down=[CoolDownItem(**c) for c in data.get("cool_down", [])],
        closing_note=data.get("closing_note", ""),
        disclaimer=data.get("disclaimer", "For safety, please consult a physician before you start working out on this plan."),
    )

    # Persist
    doc = json.loads(plan.model_dump_json())
    await db.plans.insert_one(doc)
    return plan


@api_router.get("/plans", response_model=List[WorkoutPlan])
async def list_plans(session_id: str):
    cursor = db.plans.find({"session_id": session_id}, {"_id": 0}).sort("created_at", -1).limit(50)
    docs = await cursor.to_list(50)
    return [WorkoutPlan(**d) for d in docs]


@api_router.get("/plans/{plan_id}", response_model=WorkoutPlan)
async def get_plan(plan_id: str):
    doc = await db.plans.find_one({"id": plan_id}, {"_id": 0})
    if not doc:
        raise HTTPException(status_code=404, detail="Plan not found")
    return WorkoutPlan(**doc)


@api_router.delete("/plans/{plan_id}")
async def delete_plan(plan_id: str, session_id: str):
    result = await db.plans.delete_one({"id": plan_id, "session_id": session_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Plan not found")
    return {"deleted": True}


app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)


@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
