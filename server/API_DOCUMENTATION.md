# PhishLens AI — Backend REST API Documentation

Base URL (local development): `http://localhost:5000`

All responses return JSON with a `success` boolean and a human-readable `message`.
Submitted URLs are analyzed strictly as text strings and are **never fetched or visited** by the server.

---

## 1. Health Check

- **Endpoint:** `/api/health`
- **Method:** `GET`
- **Description:** Verifies that the Express server is running and reports MongoDB connection status.

### Success Response (`200 OK`)

```json
{
  "success": true,
  "service": "PhishLens AI API",
  "status": "ok",
  "timestamp": "2026-12-17T04:10:00.000Z",
  "database": {
    "state": "connected",
    "mode": "atlas"
  }
}
```

---

## 2. Scan a URL

- **Endpoint:** `/api/scans/url`
- **Method:** `POST`
- **Request Body:**

```json
{
  "url": "http://192.168.1.45/paypal/login-verify.php"
}
```

### Success Response (`201 Created`)

```json
{
  "success": true,
  "message": "Scan completed successfully",
  "data": {
    "scan": {
      "_id": "6760f2a9c4b1e8a2f0123456",
      "type": "url",
      "input": "http://192.168.1.45/paypal/login-verify.php",
      "riskScore": 100,
      "classification": "High Risk",
      "indicators": [
        {
          "code": "INSECURE_HTTP",
          "label": "Unencrypted HTTP Connection",
          "category": "Transport Security",
          "severity": "medium",
          "points": 15,
          "explanation": "The link uses http:// instead of https://, meaning traffic is not encrypted in transit."
        }
      ],
      "explanation": "Static URL analysis of \"192.168.1.45\" detected 4 indicator(s), resulting in a score of 100/100 (High Risk).",
      "recommendations": [
        "Do not click links, reply, or share credentials or payment details from this link."
      ],
      "disclaimer": "Heuristic analysis evaluates observable structural and linguistic indicators only. A Low Risk score does not guarantee that a URL or message is safe, and detected indicators do not prove malicious intent.",
      "createdAt": "2026-12-17T04:10:05.000Z",
      "updatedAt": "2026-12-17T04:10:05.000Z"
    }
  }
}
```

> Note: Submitting the exact same URL within 5 seconds returns `200 OK` with the existing scan record to avoid accidental duplicate entries.

### Error Responses
- `400 Bad Request`: Empty URL, invalid URL format, unsupported protocol (e.g., `ftp://`), or URL > 2048 characters.

```json
{
  "success": false,
  "message": "Invalid URL format. Please include a valid scheme such as https:// or http://."
}
```

---

## 3. Scan a Message / Email

- **Endpoint:** `/api/scans/message`
- **Method:** `POST`
- **Request Body:**

```json
{
  "message": "Urgent: Your account has been suspended. Reply with your password immediately."
}
```

### Success Response (`201 Created`)

```json
{
  "success": true,
  "message": "Scan completed successfully",
  "data": {
    "scan": {
      "_id": "6760f2b0c4b1e8a2f0123457",
      "type": "message",
      "input": "Urgent: Your account has been suspended. Reply with your password immediately.",
      "riskScore": 70,
      "classification": "High Risk",
      "indicators": [
        {
          "code": "URGENCY_PRESSURE",
          "label": "Urgent or Threatening Language",
          "category": "Social Engineering",
          "severity": "medium",
          "points": 20,
          "explanation": "The message uses urgency or deadline pressure to push the reader into acting before verifying the request."
        }
      ],
      "explanation": "Static message analysis detected 3 indicator(s), resulting in a score of 70/100 (High Risk).",
      "recommendations": [
        "Do not click links, reply, or share credentials or payment details from this message."
      ],
      "disclaimer": "Heuristic analysis evaluates observable structural and linguistic indicators only. A Low Risk score does not guarantee that a URL or message is safe, and detected indicators do not prove malicious intent.",
      "createdAt": "2026-12-17T04:10:12.000Z",
      "updatedAt": "2026-12-17T04:10:12.000Z"
    }
  }
}
```

### Error Responses
- `400 Bad Request`: Empty/whitespace message or message > 10,000 characters.

---

## 4. Get Scan History (Paginated, Filtered, Searchable)

- **Endpoint:** `/api/scans`
- **Method:** `GET`
- **Query Parameters:**
  - `page` (optional, default `1`, positive integer)
  - `limit` (optional, default `10`, integer `1–100`)
  - `type` (optional: `url` or `message`)
  - `classification` (optional: `Low Risk`, `Suspicious`, or `High Risk`)
  - `search` (optional: case-insensitive text search across `input` and `explanation`, max 200 chars)

### Example Request
`GET /api/scans?page=1&limit=10&type=url&classification=Suspicious&search=bit.ly`

### Success Response (`200 OK`)

```json
{
  "success": true,
  "message": "Scans retrieved successfully",
  "data": {
    "scans": [],
    "pagination": {
      "total": 0,
      "page": 1,
      "limit": 10,
      "totalPages": 1,
      "hasNextPage": false,
      "hasPrevPage": false
    }
  }
}
```

### Error Responses
- `400 Bad Request`: Invalid `page`, `limit`, `type`, or `classification` value.

---

## 5. Get Dashboard Statistics

- **Endpoint:** `/api/scans/stats`
- **Method:** `GET`
- **Description:** Returns aggregated scan counts by classification and type, plus the 5 most recent scans.

### Success Response (`200 OK`)

```json
{
  "success": true,
  "message": "Dashboard statistics retrieved successfully",
  "data": {
    "stats": {
      "totalScans": 12,
      "lowRiskScans": 5,
      "suspiciousScans": 4,
      "highRiskScans": 3,
      "urlScans": 7,
      "messageScans": 5
    },
    "recentScans": []
  }
}
```

---

## 6. Get Single Scan by ID

- **Endpoint:** `/api/scans/:id`
- **Method:** `GET`

### Success Response (`200 OK`)
Returns `{ "success": true, "message": "Scan retrieved successfully", "data": { "scan": { ... } } }`.

### Error Responses
- `400 Bad Request`: Malformed MongoDB ObjectId (`"Invalid scan record ID format."`).
- `404 Not Found`: No scan exists with that ID (`"Scan record not found."`).

---

## 7. Delete Scan by ID

- **Endpoint:** `/api/scans/:id`
- **Method:** `DELETE`

### Success Response (`200 OK`)

```json
{
  "success": true,
  "message": "Scan deleted successfully",
  "data": {
    "deletedId": "6760f2a9c4b1e8a2f0123456"
  }
}
```

### Error Responses
- `400 Bad Request`: Malformed MongoDB ObjectId.
- `404 Not Found`: Scan record does not exist.
