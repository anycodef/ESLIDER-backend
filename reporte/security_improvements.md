# Security and Quality Improvements Report

This document outlines the security and quality enhancements implemented in the application, following the principles of OWASP and ISO/IEC 12207.

## 1. Dependency and Vulnerability Management

### Changes Made:
- **Installed `helmet`:** A middleware that sets various security-related HTTP headers to protect against common attacks like Cross-Site Scripting (XSS), clickjacking, and other well-known vulnerabilities.
- **Installed `express-rate-limit`:** A middleware to limit repeated requests to public APIs and/or endpoints such as password reset.
- **Installed `morgan`:** An HTTP request logger middleware for node.js.

### Rationale:
- **`helmet`:** Setting secure HTTP headers is a crucial first line of defense. This aligns with **OWASP A05:2021 - Security Misconfiguration**.
- **`express-rate-limit`:** This helps prevent brute-force attacks on authentication endpoints, aligning with **OWASP A07:2021 - Identification and Authentication Failures**.
- **`morgan`:** Proper logging is essential for monitoring, troubleshooting, and forensic analysis. This aligns with **OWASP A09:2021 - Security Logging and Monitoring Failures** and **ISO/IEC 12207 (Clause 6.4.3.3 - Software installation and support)**, which emphasizes the need for system monitoring.

## 2. Enhanced Authentication Security

### Changes Made:
- **Rate Limiting on Login Routes:** Implemented rate limiting on `/login/alumno`, `/login/profesor`, and `/login/administrador` to allow a maximum of 10 login attempts per 15 minutes from a single IP address.
- **Secure Headers with `helmet`:** Integrated `helmet` into the main application file (`src/index.js`) to apply security headers to all responses.
- **Improved Input Validation:** Strengthened the input validation for `username` and `password` to enforce minimum and maximum length constraints (username: 4-20, password: 8-30 characters).
- **Secure JWT Implementation:**
    - Added a 1-hour expiration time to JWTs.
    - Improved error handling in the `verifyJwt` function to provide specific error messages for expired or invalid tokens, without leaking internal details.

### Rationale:
- **Rate Limiting:** Mitigates brute-force attacks, as per **OWASP A07:2021 - Identification and Authentication Failures**.
- **Secure Headers:** Protects against various attacks, addressing **OWASP A05:2021 - Security Misconfiguration**.
- **Improved Input Validation:** Enforces stronger credential policies and prevents certain types of injection attacks, aligning with **OWASP A03:2021 - Injection**.
- **Secure JWTs:** Limiting token lifetime reduces the window of opportunity for token theft and replay attacks. Proper error handling prevents information leakage. This addresses **OWASP A07:2021 - Identification and Authentication Failures**.

## 3. Improved Logging and Monitoring

### Changes Made:
- **Integrated `morgan`:** Added `morgan('combined')` to `src/index.js` to log all incoming HTTP requests in a standardized format.

### Rationale:
- This provides visibility into the application's activity, which is crucial for detecting and responding to security incidents. This aligns with **OWASP A09:2021 - Security Logging and Monitoring Failures** and supports the operational and maintenance processes described in **ISO/IEC 12207**.