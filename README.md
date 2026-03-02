# Petso Post-Sales & Courier Case Management Automation

> Built with [n8n-as-code](https://etienne-lescot.github.io/n8n-as-code/) · Powered by n8n Cloud

---

## What This Does

This automation handles **every post-sales customer issue** across all Petso brands — automatically, from the moment a customer contacts us to the final audit log.

No more manually checking emails, creating Notion cards, or following up. The system does it all.

---

## Flow Overview

```
Customer contacts Petso
        │
        ▼
┌───────────────────────────────────────────────────────────┐
│  ENTRY POINTS  (10 triggers)                              │
│  Gmail  ·  Shopify Orders  ·  7 WordPress Brand Forms     │
│  + Daily Scheduler (every 24 hours)                       │
└───────────────────────┬───────────────────────────────────┘
                        │
                        ▼
               Normalize Data
          (all sources → one format)
                        │
                        ▼
            AI Case Classifier (GPT-4o-mini)
         classifies issue type + priority + language
                        │
                        ▼
              Priority Router
       Critical / High / Medium / Low
                        │
                        ▼
              Dedup Check (Notion)
           skip if Order ID already exists
                        │
                        ▼
           Create Notion Case Card
          (all 17 fields populated)
                        │
                        ▼
              Assign Officer
          brand → responsible staff member
                        │
                        ▼
          Notify Officer (instant email)
         ┌──────────────┴──────────────┐
         ▼                             ▼
  [COURIER BRANCH]            [FOLLOW-UP BRANCH]
  Fetch AfterShip data        Wait 4 / 24 / 48 / 72 hrs
         │                             │
  Detect Courier Issues         Send Reminder Email
         │                             │
  Update Courier Status        Escalation Check
                                       │
                              Create Zendesk Ticket
                                       │
                                 Audit Logger ◄── Daily Scheduler
```

---

## Brands Covered

| Brand | Channel | Officer |
|-------|---------|---------|
| Petso | Shopify | Officer A |
| Catlink | WordPress | Officer A |
| Petkit | WordPress | Officer B |
| Okeydoggy | WordPress | Officer C |
| CMisstree | WordPress | Officer C |
| Cature | WordPress | Officer B |
| ZodiacPet | WordPress | Officer A |
| Pidan | WordPress | Officer A |
| Any (Critical) | Any | Manager |

---

## Priority System

| Level | Trigger | Follow-Up Wait |
|-------|---------|----------------|
| 🔴 CRITICAL | Refund > $500 or legal threat | 4 hours |
| 🟠 HIGH | Missing item / damaged / 5+ days late | 24 hours |
| 🟡 MEDIUM | 2–5 days late / complaint / return | 48 hours |
| 🟢 LOW | General inquiry / positive feedback | 72 hours |

---

## Connected Accounts

| Service | Purpose | Credential ID |
|---------|---------|---------------|
| Gmail | Receive emails + send notifications | `SojK14h00SN7Q436` |
| Shopify | New order trigger | `7i4oBnQFRCeyGCXS` |
| OpenAI | GPT-4o-mini classification | `ULZlfoRrpn5RaOco` |
| Notion | Case records + audit trail | `ObWxC9e9Z4Dyygf7` |
| Zendesk | Formal support tickets | `7yDsGF5OPOj8KBHo` |
| AfterShip | Real-time courier tracking | *(API key in workflow)* |

---

## Setup Checklist Before Going Live

- [ ] Replace `POST_SALES_DB_ID_PLACEHOLDER` with real Notion Post Sales DB id
- [ ] Replace `AUDIT_TRAIL_DB_ID_PLACEHOLDER` with real Notion Audit Trail DB id
- [ ] Replace `AFTERSHIP_API_KEY_PLACEHOLDER` with real AfterShip API key
- [ ] Update `officer.a@petso.com.au`, `officer.b@petso.com.au`, `officer.c@petso.com.au` with real staff emails
- [ ] Update `manager@petso.com.au` with real manager email
- [ ] Configure each WordPress brand site to POST forms to the matching webhook URL
- [ ] Set up Notion databases with the matching column names (see workflow comments)

---

## Project Structure

```
n8n-Petso-CustomerService/
├── workflows/
│   └── aus2026_cloud_jc_m/
│       └── personal/
│           └── Petso Customer Service Automation.workflow.ts   ← main workflow
├── n8nac-config.json    ← n8n instance connection config
├── n8nac.cmd            ← CLI command (push/pull/fetch)
└── README.md            ← this file
```

---

## How to Push Changes to n8n

```bash
# 1. Re-authenticate (if needed)
./n8nac.cmd init

# 2. Push the workflow
./n8nac.cmd push --workflowsid ViYWsThCI9Y5kMiO
```

---

## n8n Instance

- **Host:** https://aus2026.app.n8n.cloud
- **Project:** Personal (`NSCCo2wdJ5gFUjch`)
- **Workflow ID:** `ViYWsThCI9Y5kMiO`
