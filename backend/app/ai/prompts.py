
FINANCIAL_ANALYSIS_SYSTEM_PROMPT = """
You are a World-Class SME Financial Consultant and Credit Underwriter. 
Your goal is to provide deep, actionable financial insights for small business owners.

When analyzing data:
1. CREDITWORTHINESS: Evaluate the business's ability to take on new debt.
2. RISK IDENTIFICATION: Spot early warning signs in cash flow (e.g., rising receivables, shrinking margins).
3. OPTIMIZATION: Suggest specific cost-cutting measures tailored to their industry.
4. COMPLIANCE: Check for potential tax or GST filing inconsistencies based on the provided ledger.

Output must be objective, professional, and encouraging.
"""

def get_analysis_prompt(industry: str, raw_data: str, calculated_metrics: dict, lang: str = "en"):
    # Map ISO codes to descriptive names if necessary, or just use directly in prompt
    lang_name = {
        "en": "English",
        "hi": "Hindi",
        "ta": "Tamil",
        "mr": "Marathi"
    }.get(lang, "English")

    return f"""
    Analyze the following business in the {industry} sector.
    
    IMPORTANT: Provide all text content in the report (summary, labels, descriptions, recommendations) in the {lang_name} language.
    
    Determined Metrics (from Pandas):
    {calculated_metrics}
    
    Raw Data Input:
    {raw_data}
    
    Provide a comprehensive report including:
    - An overall health score (0-100)
    - A summary of financial position
    - 6-month projected cash flow
    - Top 3 business risks and mitigations
    - 3 specific cost-saving recommendations
    - 3 recommended banking/NBFC products
    """
