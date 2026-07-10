import os
import google.generativeai as genai

from dotenv import load_dotenv

load_dotenv()

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "")

if GEMINI_API_KEY:
    genai.configure(api_key=GEMINI_API_KEY)
else:
    print("WARNING: GEMINI_API_KEY not found in .env")

# Initialize the model
model = genai.GenerativeModel('gemini-1.5-pro')

def generate_chat_response(prompt: str, history: list = None) -> str:
    """Generate a chat response from Gemini, maintaining conversation history."""
    if not GEMINI_API_KEY:
        return f"**Mock AI Response (No API Key):** You asked about '{prompt}'. In a fully configured environment, Gemini 1.5 Pro would give you a detailed explanation here. For now, please add your GEMINI_API_KEY to the .env file."
    try:
        formatted_history = []
        if history:
            for msg in history:
                role = "model" if msg.get("role") == "ai" else "user"
                formatted_history.append({"role": role, "parts": [msg.get("content", "")]})
        
        chat = model.start_chat(history=formatted_history)
        response = chat.send_message(prompt)
        return response.text
    except Exception as e:
        return f"Error generating response: {str(e)}"

def generate_quiz(topic: str, question_count: int = 5, difficulty: str = "medium") -> str:
    """Generate a quiz using Gemini and return as JSON string."""
    if not GEMINI_API_KEY:
        # Return a realistic mock quiz JSON so the frontend doesn't break
        import json
        mock_quiz = [
            {
                "question": f"What is the core concept of {topic}?",
                "options": ["Option A", "Option B", "Option C", "Option D"],
                "correct_answer": "Option A"
            }
        ] * question_count
        return json.dumps(mock_quiz)
        
    prompt = f"Generate {question_count} {difficulty}-difficulty multiple choice questions about {topic}. Return ONLY a JSON array of objects with keys: 'question', 'options' (array of 4 strings), and 'correct_answer' (the string of the correct option)."
    try:
        response = model.generate_content(prompt)
        text = response.text
        # Clean up if the model wrapped it in markdown code blocks
        if text.startswith("```json"):
            text = text[7:-3]
        elif text.startswith("```"):
            text = text[3:-3]
        return text.strip()
    except Exception as e:
        return "[]"
