def calculate_risk_score(risks: list) -> int:
    """
    Calculates a numerical risk score (0-100) based on detected risks.
    Categories:
    0-30: Low Risk
    31-60: Medium Risk
    61-100: High Risk
    """
    if not risks:
        return 10  # Baseline low risk for safe/clean contracts

    # Start with a base risk score of 10
    score = 10

    for r in risks:
        severity = r.get("severity", "Low").strip().lower()
        if severity == "high":
            score += 25
        elif severity == "medium":
            score += 10
        else:  # low or other
            score += 5

    # Enforce minimum and maximum limits
    return min(100, max(0, score))
