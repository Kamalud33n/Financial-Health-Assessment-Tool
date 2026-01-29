
from ..ai.llm import GeminiClient
from ..ai.prompts import get_analysis_prompt
import json

# Define the expected JSON structure for the frontend
REPORT_SCHEMA = {
    "type": "OBJECT",
    "properties": {
        "overallHealthScore": {"type": "NUMBER"},
        "summary": {"type": "STRING"},
        "metrics": {"type": "ARRAY", "items": {"type": "OBJECT"}},
        "cashFlow": {"type": "ARRAY", "items": {"type": "OBJECT"}},
        "risks": {"type": "ARRAY", "items": {"type": "OBJECT"}},
        "recommendations": {"type": "ARRAY", "items": {"type": "STRING"}},
        "products": {"type": "ARRAY", "items": {"type": "OBJECT"}},
        "benchmarkComparison": {"type": "ARRAY", "items": {"type": "OBJECT"}}
    }
}

async def process_financial_health_report(industry: str, raw_text: str, pd_metrics: dict, lang: str = "en"):
    llm = GeminiClient()
    prompt = get_analysis_prompt(industry, raw_text, pd_metrics, lang)
    
    try:
        report_json_str = await llm.generate_financial_report(prompt, REPORT_SCHEMA)
        return json.loads(report_json_str)
    except Exception as e:
        print(f"AI Service Error: {e}")
        return None
