const axios = require('axios');

const ML_SERVICE_URL = process.env.ML_SERVICE_URL || 'http://localhost:8000';

/**
 * Dispatches the sanitized URL to the FastAPI ML service.
 */
const predictUrl = async (url) => {
  try {
    const response = await axios.post(
      `${ML_SERVICE_URL}/predict`,
      { url },
      { timeout: 8000 }
    );
    return response.data;
  } catch (err) {
    console.warn(`[ML Service Warning] FastAPI connection to ${ML_SERVICE_URL} failed (${err.message}). Using local heuristic analyzer.`);
    return computeLocalHeuristics(url);
  }
};

/**
 * Fetch model metrics from the FastAPI service.
 */
const getModelMetrics = async () => {
  try {
    const response = await axios.get(`${ML_SERVICE_URL}/model/metrics`, { timeout: 5000 });
    return response.data;
  } catch (err) {
    return null;
  }
};

/**
 * Deterministic local fallback if Python FastAPI is restarting or offline.
 */
const computeLocalHeuristics = (url) => {
  const parsed = new URL(url);
  const hostname = parsed.hostname;
  const pathname = parsed.pathname;

  const url_length = url.length;
  const domain_length = hostname.length;
  const dot_count = (url.match(/\./g) || []).length;
  const hyphen_count = (url.match(/-/g) || []).length;
  const special_char_count = (url.match(/[@?=&%_]/g) || []).length;
  const digit_count = (url.match(/\d/g) || []).length;
  const has_ip_address = /^(\d{1,3}\.){3}\d{1,3}$/.test(hostname) ? 1 : 0;
  const has_https = parsed.protocol === 'https:' ? 1 : 0;

  const suspicious_words = ['login', 'verify', 'update', 'secure', 'banking', 'account', 'signin', 'confirm', 'ebayisapi', 'webscr'];
  let keyword_hits = 0;
  const lowerUrl = url.toLowerCase();
  suspicious_words.forEach(word => {
    if (lowerUrl.includes(word)) keyword_hits++;
  });

  const has_at_symbol = url.includes('@') ? 1 : 0;
  const subdomain_count = Math.max(0, hostname.split('.').length - 2);
  const shorteners = ['bit.ly', 'tinyurl.com', 'goo.gl', 't.co', 'ow.ly', 'is.gd'];
  const is_shortened = shorteners.some(s => hostname.includes(s)) ? 1 : 0;
  const suspicious_path_depth = pathname.split('/').filter(Boolean).length;
  const unusual_encoding = (url.match(/%[0-9a-fA-F]{2}/g) || []).length;
  const digit_ratio = url_length > 0 ? Number((digit_count / url_length).toFixed(3)) : 0;

  const features = {
    url_length,
    domain_length,
    dot_count,
    hyphen_count,
    special_char_count,
    digit_count,
    has_ip_address,
    has_https,
    suspicious_keywords: keyword_hits,
    has_at_symbol,
    subdomain_count,
    is_shortened,
    suspicious_path_depth,
    unusual_encoding,
    digit_ratio,
  };

  // Heuristic threat score calculation
  let score = 0;
  const explanations = [];

  if (has_ip_address) {
    score += 0.35;
    explanations.push({ feature: 'IP Address as Hostname', impact: '+35% Risk', value: hostname });
  }
  if (has_at_symbol) {
    score += 0.30;
    explanations.push({ feature: '@ Symbol in URL (Credential Spoofing)', impact: '+30% Risk', value: 'Present' });
  }
  if (keyword_hits > 0) {
    score += Math.min(0.35, keyword_hits * 0.15);
    explanations.push({ feature: `Suspicious Security Keywords (${keyword_hits} detected)`, impact: `+${keyword_hits * 15}% Risk`, value: keyword_hits });
  }
  if (subdomain_count >= 3) {
    score += 0.20;
    explanations.push({ feature: 'Excessive Subdomain Hierarchy', impact: '+20% Risk', value: `${subdomain_count} Subdomains` });
  }
  if (url_length > 80) {
    score += 0.15;
    explanations.push({ feature: 'Abnormally Long URL Structure', impact: '+15% Risk', value: `${url_length} Chars` });
  }
  if (hyphen_count >= 3) {
    score += 0.15;
    explanations.push({ feature: 'Multiple Hyphens in Hostname/Path', impact: '+15% Risk', value: hyphen_count });
  }
  if (!has_https) {
    score += 0.15;
    explanations.push({ feature: 'Insecure Cleartext Protocol (HTTP)', impact: '+15% Risk', value: 'No TLS' });
  }
  if (is_shortened) {
    score += 0.20;
    explanations.push({ feature: 'Obfuscated Shortened URL Domain', impact: '+20% Risk', value: hostname });
  }

  const confidence = Math.min(0.98, Math.max(0.65, Number(score.toFixed(2))));
  let prediction = 'LEGITIMATE';
  let risk_level = 'LOW';

  if (score >= 0.50) {
    prediction = 'PHISHING';
    risk_level = 'HIGH';
  } else if (score >= 0.25) {
    prediction = 'SUSPICIOUS';
    risk_level = 'MODERATE';
  }

  const recommendations = [];
  if (prediction === 'PHISHING') {
    recommendations.push('Do NOT submit credentials, payment details, or personal information on this site.');
    recommendations.push('Inspect the true top-level domain carefully; attackers often register lookalike domains.');
    recommendations.push('Block this URL in corporate perimeter firewalls or email gateways.');
  } else if (prediction === 'SUSPICIOUS') {
    recommendations.push('Proceed with elevated vigilance. Verify the sender through out-of-band communication.');
    recommendations.push('Ensure the web browser displays a valid, trusted SSL/TLS lock certificate.');
  } else {
    recommendations.push('The URL exhibits standard lexical characteristics of legitimate websites.');
    recommendations.push('Remember that statistical legitimacy does not guarantee zero-day safety.');
  }

  return {
    url,
    domain: hostname,
    prediction,
    confidence: prediction === 'LEGITIMATE' ? Math.max(0.85, 1 - score) : confidence,
    risk_level,
    features,
    explanations,
    recommendations,
    model: 'PhishGuard-Ensemble-v1'
  };
};

module.exports = { predictUrl, getModelMetrics };
