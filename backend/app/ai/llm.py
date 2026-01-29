
import os
from google import genai
from .prompts import FINANCIAL_ANALYSIS_SYSTEM_PROMPT

class GeminiClient:
    def __init__(self):
        # Obtain API key from environment variable provided by the platform
        api_key = os.getenv("API_KEY")
        if not api_key:
            raise ValueError("API_KEY environment variable is not configured.")
        
        self.client = genai.Client(api_key=api_key)
        self.model_name = "gemini-3-pro-preview"

    async def generate_financial_report(self, prompt: str, schema: dict):
        """
        Interacts with the Gemini model to produce a structured financial report.
        Utilizes thinking budget for complex credit underwriting logic.
        """
        try:
            response = self.client.models.generate_content(
                model=self.model_name,
                contents=prompt,
                config={
                    "system_instruction": FINANCIAL_ANALYSIS_SYSTEM_PROMPT,
                    "response_mime_type": "application/json",
                    "response_schema": schema,
                    "thinking_config": {"thinking_budget": 16384}
                }
            )
            return response.text
        except Exception as e:
            print(f"Gemini API Error: {str(e)}")
            return None
