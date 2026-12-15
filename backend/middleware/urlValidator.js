const validator = require('validator');
const { URL } = require('url');

const validateUrlInput = (req, res, next) => {
  let { url } = req.body;

  if (!url || typeof url !== 'string') {
    return res.status(400).json({
      success: false,
      message: 'Target URL is required and must be a valid string.',
    });
  }

  url = url.trim();

  // Max length check
  if (url.length > 2048) {
    return res.status(400).json({
      success: false,
      message: 'URL length exceeds maximum RFC limit of 2048 characters.',
    });
  }

  // Ensure protocol
  if (!url.startsWith('http://') && !url.startsWith('https://')) {
    url = 'https://' + url;
  }

  let parsed;
  try {
    parsed = new URL(url);
  } catch (err) {
    return res.status(400).json({
      success: false,
      message: 'Malformed URL syntax. Could not parse URL structure.',
    });
  }

  // Protocol check: only http and https allowed
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    return res.status(400).json({
      success: false,
      message: `Invalid protocol: ${parsed.protocol}. Only http: and https: protocols are permitted.`,
    });
  }

  const hostname = parsed.hostname.toLowerCase();

  // SSRF Protection: block loopback and private IPs
  const blockedHostnames = ['localhost', '127.0.0.1', '0.0.0.0', '::1', 'metadata.google.internal', 'instance-data'];
  if (blockedHostnames.includes(hostname)) {
    return res.status(400).json({
      success: false,
      message: 'Security Boundary: Localhost and internal loopback addresses cannot be scanned (SSRF Shield).',
    });
  }

  // Private RFC1918 IPv4 ranges
  const isPrivateIP = (ip) => {
    const parts = ip.split('.').map(Number);
    if (parts.length !== 4) return false;
    if (parts[0] === 10) return true;
    if (parts[0] === 172 && parts[1] >= 16 && parts[1] <= 31) return true;
    if (parts[0] === 192 && parts[1] === 168) return true;
    if (parts[0] === 169 && parts[1] === 254) return true; // Link-local
    return false;
  };

  if (validator.isIP(hostname) && isPrivateIP(hostname)) {
    return res.status(400).json({
      success: false,
      message: 'Security Boundary: Private internal network addresses cannot be scanned (SSRF Shield).',
    });
  }

  // Attach sanitized target URL to request
  req.sanitizedUrl = url;
  req.targetHostname = hostname;
  next();
};

module.exports = { validateUrlInput };
