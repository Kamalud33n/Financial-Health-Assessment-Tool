import pandas as pd
import numpy as np

def calculate_sme_metrics(data_dict: dict):
    """
    Simulates Python Pandas backend processing for financial ratios.
    Input: Raw ledger/GST data.
    Output: Key performance indicators.
    """
    try:
        df = pd.DataFrame(data_dict)
        
        # Normalize column names to lowercase for robust matching
        df.columns = [str(c).lower().strip() for c in df.columns]
        
        # Check for essential columns
        if 'revenue' not in df.columns or 'expenses' not in df.columns:
            return {
                "status": "incomplete_data",
                "note": "Required columns 'revenue' and 'expenses' not detected for deterministic calculation."
            }

        # Financial Ratio Logic
        revenue = pd.to_numeric(df['revenue'], errors='coerce').fillna(0).sum()
        expenses = pd.to_numeric(df['expenses'], errors='coerce').fillna(0).sum()
        net_profit = revenue - expenses
        
        # Simulating balance sheet items from data with fallbacks
        assets = pd.to_numeric(df.get('assets', pd.Series([0])), errors='coerce').fillna(0).sum()
        liabilities = pd.to_numeric(df.get('liabilities', pd.Series([0])), errors='coerce').fillna(0).sum()
        debt = pd.to_numeric(df.get('debt', pd.Series([0])), errors='coerce').fillna(0).sum()
        equity = pd.to_numeric(df.get('equity', pd.Series([1])), errors='coerce').fillna(1).sum() # Avoid zero equity
        cash = pd.to_numeric(df.get('cash', pd.Series([0])), errors='coerce').fillna(0).sum()
        
        # Calculate Ratios
        current_ratio = assets / liabilities if liabilities > 0 else (1.0 if assets == 0 else 2.0)
        debt_to_equity = debt / equity if equity != 0 else 0
        
        # Calculate Runway (months)
        monthly_burn = expenses / 12 if expenses > 0 else 1
        cash_runway = cash / monthly_burn if cash > 0 else 0
        
        metrics = {
            "net_profit_margin": round((net_profit / revenue) * 100, 2) if revenue > 0 else 0,
            "current_ratio": round(current_ratio, 2),
            "debt_to_equity": round(debt_to_equity, 2),
            "cash_runway_months": round(cash_runway, 1),
            "total_revenue": revenue,
            "total_expenses": expenses
        }
        
        return metrics
    except Exception as e:
        print(f"Calculation Error: {e}")
        return {"status": "error", "message": str(e)}
