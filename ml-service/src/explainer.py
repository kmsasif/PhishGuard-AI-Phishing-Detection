"""
PhishGuard - Explainable AI (XAI) & Recommendation Module
Provides feature-level interpretability and actionable cybersecurity guidance.
"""

def generate_explanations(features: dict, prediction: str, confidence: float) -> list:
    """
    Computes observable risk influences based on feature deviations and importance weights.
    """
    explanations = []

    # 1. IP address in hostname
    if features.get('has_ip_address', 0) == 1:
        explanations.append({
            'feature': 'Raw IP Hostname Detected',
            'impact': 'Critical Threat Signal',
            'value': 'True (Direct IPv4 Addressing)'
        })

    # 2. @ symbol userinfo spoofing
    if features.get('has_at_symbol', 0) == 1:
        explanations.append({
            'feature': '@ Symbol in URL (Userinfo Spoofing)',
            'impact': 'High Risk Factor',
            'value': 'Present'
        })

    # 3. Suspicious Keywords
    kw_count = features.get('suspicious_keywords', 0)
    if kw_count > 0:
        explanations.append({
            'feature': f'Credential / Security Keywords ({kw_count} detected)',
            'impact': 'High Risk Signal',
            'value': f'{kw_count} keyword matches'
        })

    # 4. Excessive Subdomains
    subdomains = features.get('subdomain_count', 0)
    if subdomains >= 2:
        explanations.append({
            'feature': 'Excessive Subdomain Nesting',
            'impact': 'Moderate Risk Signal',
            'value': f'{subdomains} subdomains'
        })

    # 5. URL Shortener
    if features.get('is_shortened', 0) == 1:
        explanations.append({
            'feature': 'Obfuscated Shortened URL Domain',
            'impact': 'Moderate Risk Signal',
            'value': 'Detected'
        })

    # 6. Absence of HTTPS
    if features.get('has_https', 1) == 0:
        explanations.append({
            'feature': 'Insecure Cleartext Protocol (HTTP)',
            'impact': 'Security Warning',
            'value': 'No HTTPS / TLS'
        })

    # 7. URL Length
    url_len = features.get('url_length', 0)
    if url_len > 75:
        explanations.append({
            'feature': 'Abnormally Long URL Structure',
            'impact': 'Anomalous Length',
            'value': f'{url_len} characters'
        })

    # 8. Hyphen count
    hyphens = features.get('hyphen_count', 0)
    if hyphens >= 3:
        explanations.append({
            'feature': 'Multiple Hyphens in Hostname / Path',
            'impact': 'Lookalike Domain Pattern',
            'value': f'{hyphens} hyphens'
        })

    # If legitimate and no warning flags triggered
    if not explanations and prediction == 'LEGITIMATE':
        explanations.append({
            'feature': 'Standard Domain Morphology',
            'impact': 'Legitimate Indicator',
            'value': 'Within normal variance'
        })
        explanations.append({
            'feature': 'Valid HTTPS Protocol',
            'impact': 'Standard TLS Transport',
            'value': 'Encrypted'
        })

    return explanations

def generate_recommendations(prediction: str, risk_level: str) -> list:
    """
    Returns tailored cybersecurity directives based on model verdict.
    """
    if prediction == 'PHISHING':
        return [
            "DO NOT enter passwords, banking details, or sensitive personal credentials on this destination.",
            "Inspect the domain name carefully; attackers frequently exploit subtle typographical variations (typosquatting).",
            "Report this URL to your organization's IT Security Operations Center (SOC) or email security gateway.",
            "If credentials have already been entered, immediately change passwords and revoke active session tokens."
        ]
    elif prediction == 'SUSPICIOUS':
        return [
            "Proceed with heightened vigilance. The URL exhibits structural patterns atypical for established domains.",
            "Verify the legitimacy of the sender through independent communication channels before interacting.",
            "Confirm that the website displays a valid SSL certificate matching the expected corporate identity.",
            "Avoid downloading file attachments or clicking secondary prompts until domain authenticity is confirmed."
        ]
    else:
        return [
            "The model identifies lexical and structural characteristics consistent with legitimate web destinations.",
            "Note: Automated classifications represent statistical risk assessments and cannot guarantee absolute safety.",
            "Always inspect URLs for unexpected redirects or secondary credential prompts."
        ]
