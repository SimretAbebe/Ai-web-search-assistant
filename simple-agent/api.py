import os
from dotenv import load_dotenv
load_dotenv()

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import google.generativeai as genai


API_KEY = os.getenv("GOOGLE_API_KEY")

if not API_KEY:
    raise ValueError("GOOGLE_API_KEY not found. Add it to your environment or .env file.")

genai.configure(api_key=API_KEY)

model = genai.GenerativeModel("gemini-2.0-flash")

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
async def home():
    return {"message": "Gemini API is running 🚀"}


@app.post("/ask")
async def ask_gemini(payload: dict):
    
    user_message = payload.get("question") or payload.get("message") or ""

    if not user_message:
        return {"error": "Message is required."}

    try:
        response = model.generate_content(user_message)

        return {"answer": response.text}   
    except Exception as e:
        return {"error": str(e)}


@app.post("/stream")
async def stream_gemini(payload: dict):
    user_message = payload.get("question") or payload.get("message") or ""

    if not user_message:
        return {"error": "Message is required."}

    try:
        responses = model.generate_content(user_message, stream=True)
        full_text = ""
        for chunk in responses:
            if chunk.text:
                full_text += chunk.text

        return {"answer": full_text}   
    except Exception as e:
        return {"error": str(e)}
