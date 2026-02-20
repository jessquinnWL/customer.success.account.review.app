<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# SuccessDeck — CSM Intelligence Terminal

A CSM-facing dashboard that loads account intelligence when a Business ID is entered. Data is fetched from an n8n workflow that pulls from Salesforce, Zoho CRM, Zoho Analytics, Planhat, and Intercom — then returned synchronously to open the dashboard.

## Run Locally

**Prerequisites:** Node.js

1. Install dependencies:
   `npm install`
2. Run the app:
   `npm run dev`

---

## How It Works

1. CSM enters a **Business ID** and clicks **Open Account**
2. The app POSTs the Business ID to an **n8n webhook**
3. n8n runs the appropriate workflow based on account type (see below)
4. n8n responds with the shaped account JSON via a **Respond to Webhook** node
5. The app reads the response and opens the dashboard — no page reload

```
App                          n8n
 |                            |
 |-- POST /webhook/... -----> |
 |                            | (runs workflow, pulls data)
 |                            |
 |<-- 200 { accountData } --- |
 |                            |
 | (opens dashboard)          |
```

### Webhook Details

- **URL:** `https://n8n.wellnessliving.cc/webhook/17cd4700-852d-479f-91bc-c0bbaeb79258`
- **Method:** POST
- **Request payload:** `{ "businessId": "12345" }`

---

## Account Types

n8n determines account type by checking the **Launch Date / Go Live Date in Planhat**.

| Condition | Account Type |
|---|---|
| Launch date is within 30 days | `"onboarding"` |
| Launch date is older than 30 days | `"regular"` |

The response includes `"accountType": "onboarding"` or `"accountType": "regular"` so the app knows which view to render.

---

## Data Sources by Account Type

### Recently Boarded (`"onboarding"`)

| Data | Source |
|---|---|
| Zoom Call Details | Salesforce |
| Zoom Data | Zoho CRM |
| Onboarding Data | Zoho CRM |
| Conversation Data | Intercom |
| Call Transcript Data | Intercom |
| Zoom Call Details | Planhat |
| Escalation Data | Zoho Analytics |
| Issues Data | Planhat |

### Regular (`"regular"`)

| Data | Source |
|---|---|
| Conversation Data | Intercom |
| Call Transcript Data | Intercom |
| Zoom Call Details | Planhat |
| Escalation Data | Zoho Analytics |
| Issues Data | Planhat |

---

## n8n Response Shape

n8n's **Respond to Webhook** node must return JSON matching this structure.

> `onboarding` and `zoomCalls` (multi-source) are **only present** for `accountType: "onboarding"`. All other fields are present for both account types.

```json
{
  "accountType": "onboarding",

  "account": {
    "id": "12345",
    "name": "Acme Fitness",
    "industry": "Health & Wellness",
    "tier": "Growth",
    "csm": "Alex Johnson",
    "launchDate": "2026-02-01",
    "renewalDate": "2027-01-01",
    "healthScore": 82
  },

  "onboarding": {
    "stage": "Implementation",
    "kickoffDate": "2026-01-10",
    "goLiveDate": "2026-02-15",
    "progressPercent": 65,
    "obSpecialist": "Jordan Lee",
    "milestones": [
      { "label": "Kickoff Call", "dueDate": "2026-01-10", "completed": true },
      { "label": "Data Migration", "dueDate": "2026-01-24", "completed": true },
      { "label": "Staff Training", "dueDate": "2026-02-07", "completed": false },
      { "label": "Go Live", "dueDate": "2026-02-15", "completed": false }
    ]
  },

  "zoomCalls": [
    {
      "date": "2026-02-10T14:00:00Z",
      "duration": 45,
      "topic": "Onboarding Check-in",
      "attendees": ["Alex Johnson", "Jane Smith"],
      "recordingUrl": "https://zoom.us/rec/...",
      "notes": "Discussed data migration blockers.",
      "source": "Salesforce"
    }
  ],

  "conversations": [
    {
      "id": "conv_001",
      "date": "2026-02-12T09:30:00Z",
      "subject": "Question about staff login setup",
      "status": "closed",
      "assignee": "Alex Johnson",
      "preview": "Hi, we are having trouble getting our front desk staff..."
    }
  ],

  "callTranscripts": [
    {
      "date": "2026-02-10T14:00:00Z",
      "duration": 45,
      "summary": "Client raised concerns about migration timeline. Agreed to extend by one week.",
      "actionItems": ["Send revised go-live timeline", "Schedule follow-up for Feb 17"],
      "participants": ["Alex Johnson", "Jane Smith"]
    }
  ],

  "escalations": [
    {
      "id": "esc_001",
      "type": "Technical",
      "severity": "high",
      "dateOpened": "2026-02-08T00:00:00Z",
      "status": "open",
      "description": "Client unable to complete staff import — CSV format mismatch."
    }
  ],

  "issues": [
    {
      "id": "iss_001",
      "title": "Staff import failing on bulk upload",
      "category": "Data & Imports",
      "priority": "high",
      "dateOpened": "2026-02-08T00:00:00Z",
      "status": "in_progress"
    }
  ]
}
```

---

## Dashboard Views

### Onboarding View
Rendered when `accountType === "onboarding"`. Focused on: **Is this account on track to go live?**

Surfaces:
- Onboarding milestone progress
- Go live date countdown
- Zoom call history (Salesforce + Zoho + Planhat)
- Open escalations and issues
- Recent Intercom conversations and call transcripts

### Regular View
Rendered when `accountType === "regular"`. Focused on: **Is this account healthy? Any churn or escalation risk?**

Surfaces:
- Health score
- Open escalations and issues
- Recent Intercom conversations and call transcripts
- Zoom call history (Planhat)

---

## Files

| File | Purpose |
|---|---|
| `App.tsx` | Main app shell, login flow, webhook call, state management |
| `types.ts` | TypeScript interfaces for all account data |
| `components/Dashboard.tsx` | Dashboard view (metrics, charts, goals) |
| `components/Presentation.tsx` | Presentation/slide view |
| `services/geminiService.ts` | Gemini AI service (email summary generation) |
