"""
PhishGuard - Deterministic URL Feature Extraction Module
Extracts 15 lexical, structural, and syntactic signals from URL strings.
RFC 3986 compliant, ZERO network socket connections (SSRF immune).
"""

import re
from urllib.parse import urlparse
import numpy as np

# Common suspicious keywords associated with phishing credential harvesting
SUSPICIOUS_KEYWORDS = [
    'login', 'verify', 'update', 'secure', 'banking', 'account', 'signin',
    'confirm', 'password', 'credential', 'authenticate', 'wallet', 'webscr',
    'ebayisapi', 'paypal', 'appleid', 'security', 'billing', 'support'
]

# Established URL shortening services
SHORTENING_SERVICES = [
    'bit.ly', 'tinyurl.com', 'goo.gl', 't.co', 'ow.ly', 'is.gd', 'buff.ly',
    'adf.ly', 'bit.do', 'cutt.ly', 'rb.gy', 'shorte.st'
]

FEATURE_NAMES = [
    'url_length',
    'domain_length',
    'dot_count',
    'hyphen_count',
    'special_char_count',
    'digit_count',
    'has_ip_address',
    'has_https',
    'suspicious_keywords',
    'has_at_symbol',
    'subdomain_count',
    'is_shortened',
    'suspicious_path_depth',
    'unusual_encoding',
    'digit_ratio',
]

def extract_features_dict(url: str) -> dict:
    """
    Extracts all 15 features from a URL string and returns them as a Python dictionary.
    """
    if not url or not isinstance(url, str):
        url = ""

    url = url.strip()
    if not (url.startswith('http://') or url.startswith('https://')):
        url = 'https://' + url

    try:
        parsed = urlparse(url)
    except Exception:
        parsed = urlparse('https://invalid-url.local')

    hostname = (parsed.hostname or '').lower()
    path = parsed.path or ''
    query = parsed.query or ''
    lower_url = url.lower()

    # 1. url_length
    url_length = len(url)

    # 2. domain_length
    domain_length = len(hostname)

    # 3. dot_count
    dot_count = url.count('.')

    # 4. hyphen_count
    hyphen_count = url.count('-')

    # 5. special_char_count (@, ?, =, &, %, _)
    special_char_count = len(re.findall(r'[@?=&%_]', url))

    # 6. digit_count
    digit_count = len(re.findall(r'\d', url))

    # 7. has_ip_address (IPv4 regex pattern)
    ip_pattern = r'^(\d{1,3}\.){3}\d{1,3}$'
    has_ip_address = 1 if re.match(ip_pattern, hostname) else 0

    # 8. has_https
    has_https = 1 if (parsed.scheme == 'https' or lower_url.startswith('https://')) else 0

    # 9. suspicious_keywords
    suspicious_keywords = sum(1 for kw in SUSPICIOUS_KEYWORDS if kw in lower_url)

    # 10. has_at_symbol
    has_at_symbol = 1 if '@' in url else 0

    # 11. subdomain_count
    parts = hostname.split('.')
    # e.g., 'example.com' has 2 parts -> 0 subdomains; 'sub.example.com' has 3 parts -> 1 subdomain
    subdomain_count = max(0, len(parts) - 2) if len(parts) > 2 else 0

    # 12. is_shortened
    is_shortened = 1 if any(shortener in hostname for shortener in SHORTENING_SERVICES) else 0

    # 13. suspicious_path_depth
    path_segments = [p for p in path.split('/') if p]
    suspicious_path_depth = len(path_segments)

    # 14. unusual_encoding (percent-encoded characters e.g. %20, %2f)
    unusual_encoding = len(re.findall(r'%[0-9a-fA-F]{2}', url))

    # 15. digit_ratio
    digit_ratio = round(digit_count / url_length, 4) if url_length > 0 else 0.0

    return {
        'url_length': url_length,
        'domain_length': domain_length,
        'dot_count': dot_count,
        'hyphen_count': hyphen_count,
        'special_char_count': special_char_count,
        'digit_count': digit_count,
        'has_ip_address': has_ip_address,
        'has_https': has_https,
        'suspicious_keywords': suspicious_keywords,
        'has_at_symbol': has_at_symbol,
        'subdomain_count': subdomain_count,
        'is_shortened': is_shortened,
        'suspicious_path_depth': suspicious_path_depth,
        'unusual_encoding': unusual_encoding,
        'digit_ratio': digit_ratio,
    }

def extract_features_vector(url: str) -> np.ndarray:
    """
    Extracts ordered 1D numpy vector representing the 15 features for model inference.
    """
    f = extract_features_dict(url)
    return np.array([f[name] for name in FEATURE_NAMES], dtype=float)
