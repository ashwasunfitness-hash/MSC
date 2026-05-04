"""Backend tests for My Strength Coach API"""
import os
import uuid
import pytest
import requests

BASE_URL = os.environ.get("REACT_APP_BACKEND_URL", "https://fit-india-app-1.preview.emergentagent.com").rstrip("/")
API = f"{BASE_URL}/api"
TIMEOUT = 120


@pytest.fixture(scope="module")
def session_id():
    return f"TEST_{uuid.uuid4().hex[:8]}"


@pytest.fixture(scope="module")
def basic_intake(session_id):
    return {
        "session_id": session_id,
        "name": "TestUser",
        "gender": "Male",
        "age": 28,
        "height_cm": 175,
        "weight_kg": 70,
        "experience": "Beginner",
        "goals": ["Strength"],
        "targets": ["Full Body"],
        "duration_minutes": 30,
        "location": "Home (No Equipment)",
        "equipment": [],
        "medical_conditions": "none",
    }


# Health
def test_root():
    r = requests.get(f"{API}/", timeout=30)
    assert r.status_code == 200
    assert "My Strength Coach" in r.json().get("message", "")


# Generate plan - happy path
@pytest.fixture(scope="module")
def generated_plan(basic_intake):
    r = requests.post(f"{API}/generate-plan", json=basic_intake, timeout=TIMEOUT)
    assert r.status_code == 200, f"Failed: {r.status_code} {r.text[:300]}"
    return r.json()


def test_generate_plan_structure(generated_plan, basic_intake):
    p = generated_plan
    assert p["id"]
    assert p["session_id"] == basic_intake["session_id"]
    assert p["created_at"]
    assert p["greeting"]
    assert p["session_overview"]
    assert "safety" in p
    assert isinstance(p["warm_up"], list) and len(p["warm_up"]) > 0
    assert isinstance(p["main_workout"], list) and len(p["main_workout"]) >= 4
    assert isinstance(p["cool_down"], list) and len(p["cool_down"]) > 0
    assert p["closing_note"]
    assert p["disclaimer"]
    # Required workout fields
    w = p["main_workout"][0]
    for k in ["exercise", "muscle_group", "sets", "reps", "tempo", "rest", "how_to"]:
        assert k in w


# Age validation
def test_generate_plan_age_too_low(basic_intake):
    payload = {**basic_intake, "age": 13, "session_id": basic_intake["session_id"] + "_low"}
    r = requests.post(f"{API}/generate-plan", json=payload, timeout=30)
    assert r.status_code == 400
    assert "14" in r.json().get("detail", "")


def test_generate_plan_age_too_high(basic_intake):
    payload = {**basic_intake, "age": 61, "session_id": basic_intake["session_id"] + "_high"}
    r = requests.post(f"{API}/generate-plan", json=payload, timeout=30)
    assert r.status_code == 400


# Severe medical condition
@pytest.fixture(scope="module")
def severe_plan(basic_intake):
    payload = {
        **basic_intake,
        "session_id": basic_intake["session_id"] + "_sev",
        "medical_conditions": "hypertension and heart condition",
    }
    r = requests.post(f"{API}/generate-plan", json=payload, timeout=TIMEOUT)
    assert r.status_code == 200, f"Failed: {r.status_code} {r.text[:300]}"
    return r.json()


def test_severe_safety_flagged(severe_plan):
    assert severe_plan["safety"]["show_doctor_notice"] is True
    # safer_alternatives should be populated for severe condition
    assert isinstance(severe_plan["safety"]["safer_alternatives"], list)
    assert len(severe_plan["safety"]["safer_alternatives"]) > 0


# List plans
def test_list_plans(session_id, generated_plan):
    r = requests.get(f"{API}/plans", params={"session_id": session_id}, timeout=30)
    assert r.status_code == 200
    plans = r.json()
    assert isinstance(plans, list)
    assert len(plans) >= 1
    # No _id leaks
    assert all("_id" not in p for p in plans)
    # Sorted by created_at desc
    if len(plans) >= 2:
        assert plans[0]["created_at"] >= plans[1]["created_at"]


# Get specific plan
def test_get_plan(generated_plan):
    pid = generated_plan["id"]
    r = requests.get(f"{API}/plans/{pid}", timeout=30)
    assert r.status_code == 200
    assert r.json()["id"] == pid


def test_get_plan_not_found():
    r = requests.get(f"{API}/plans/nonexistent-id", timeout=30)
    assert r.status_code == 404


# Delete plan
def test_delete_plan(basic_intake):
    # Create a fresh plan to delete
    payload = {**basic_intake, "session_id": basic_intake["session_id"] + "_del"}
    r = requests.post(f"{API}/generate-plan", json=payload, timeout=TIMEOUT)
    assert r.status_code == 200
    pid = r.json()["id"]
    sid = payload["session_id"]

    d = requests.delete(f"{API}/plans/{pid}", params={"session_id": sid}, timeout=30)
    assert d.status_code == 200
    assert d.json().get("deleted") is True

    # Verify gone
    g = requests.get(f"{API}/plans/{pid}", timeout=30)
    assert g.status_code == 404


def test_delete_plan_wrong_session(generated_plan):
    pid = generated_plan["id"]
    r = requests.delete(f"{API}/plans/{pid}", params={"session_id": "wrong_session"}, timeout=30)
    assert r.status_code == 404
