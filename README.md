# Customer Service Automation — Post-Sales & Delivery Management

> Built with [n8n-as-code](https://etienne-lescot.github.io/n8n-as-code/) · Powered by n8n Cloud

---

## Overview

A production-grade **n8n workflow automation** that handles end-to-end customer support operations for multi-channel e-commerce businesses. Routes, classifies, escalates, and tracks customer issues from intake to resolution with full audit trail.

## What It Does

- **Multi-Channel Intake:** Gmail, Shopify Orders, 7+ Brand Webhooks
- **AI-Powered Classification:** GPT-4o-mini automatically analyzes priority & issue type
- **Smart Deduplication:** Prevents duplicate case creation
- **Staff Assignment:** Route cases by brand/priority to appropriate team member
- **Real-Time Delivery Tracking:** AfterShip API integration for courier status
- **Automated Follow-Ups:** Priority-based reminders (4/24/48/72 hours)
- **Escalation Management:** Automatic Zendesk ticket creation for critical cases
- **Complete Audit Trail:** Notion logging for compliance & reporting

## The 13-Step Journey

Every customer issue flows through: **Intake → Normalize → Classify → Route → Dedup → Create → Assign → Alert → Track → Wait → Remind → Escalate → Log**

## Priority System

| Level | Trigger | Follow-Up Wait |
|-------|---------|---|
| 🔴 CRITICAL | High-value refund or legal threat | 4 hours |
| 🟠 HIGH | Missing item / Damaged / 5+ days late | 24 hours |
| 🟡 MEDIUM | 2–5 days late / Complaint / Return | 48 hours |
| 🟢 LOW | General inquiry / Positive feedback | 72 hours |

## Tech Stack

- **Orchestration:** n8n Cloud
- **IaC:** n8n-as-code (TypeScript + Decorators)
- **Case Database:** Notion API
- **Email:** Gmail API (inbound + notifications)
- **E-Commerce:** Shopify API (optional)
- **AI Classification:** OpenAI GPT-4o-mini
- **Escalation:** Zendesk API (optional)
- **Delivery Tracking:** AfterShip API (optional)

## Setup

### 1. Prerequisites

- n8n Cloud account (or self-hosted n8n)
- Gmail account with app-specific password
- OpenAI API key
- Notion workspace with two databases
- Optional: Shopify, Zendesk, AfterShip accounts

### 2. Clone & Install

\\\ash
git clone <repo-url>
cd Customer-Service-Automation
npm install -D @n8n-as-code
cp .env.example .env
\\\

### 3. Configure .env

Edit .env with your actual values:

\\\
NOTION_POST_SALES_DB_ID=your_notion_db_id
NOTION_AUDIT_TRAIL_DB_ID=your_audit_trail_db_id
AFTERSHIP_API_KEY=your_aftership_key
STAFF_OFFICER_PRIMARY_EMAIL=primary@company.com
STAFF_OFFICER_SECONDARY_EMAIL=secondary@company.com
STAFF_OFFICER_TERTIARY_EMAIL=tertiary@company.com
STAFF_MANAGER_EMAIL=manager@company.com
\\\

### 4. Set Up Notion Databases

Create two databases with these columns:

**Post Sales Database:**
Case ID, Brand, Source, Customer Name, Customer Email, Order ID, Product SKU, Issue Type, Priority, Status, Description, Courier Name, Tracking Number, AI Classification, Language, Suggested Action, Date Created

**Audit Trail Database:**
Timestamp, Case ID, Action, Changed By, Details

### 5. Configure n8n Credentials

Create credentials in n8n for:
- Gmail (OAuth 2.0)
- OpenAI (API Key)
- Notion (Integration Token)
- Shopify, Zendesk, AfterShip (if using)

### 6. Deploy

\\\ash
npx n8nac push --filename \"workflows/aus2026_cloud_jc_m/personal/Petso Customer Service Automation.workflow.ts\"
\\\

## Customization

- **Add Channels:** Create new webhook nodes (copy WebhookBrand1 pattern)
- **Change Assignment:** Modify the "Assign Officer" code node
- **Adjust Timing:** Edit "Follow Up Wait" node for different reminder schedules
- **Brand Mapping:** Customize in the assignment logic

## Monitoring

- **Active Cases:** View your Notion "Post Sales" database
- **Audit Log:** Check Notion "Audit Trail" for execution history
- **Errors:** Review n8n execution logs

## Performance

- 26 Nodes | 30 Connections
- Typical processing: 5-10 seconds per case
- Tested up to 500+ cases/day
- Parallel execution: Courier tracking + Follow-up reminder run simultaneously

## License

Portfolio-ready automation template. Use and customize freely.

---

**More Details:** See [WORKFLOW_FLOW_GUIDE.md](WORKFLOW_FLOW_GUIDE.md) for a detailed 13-step walkthrough with examples.
