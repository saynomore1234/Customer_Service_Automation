# How the Automation Works
## A Step-by-Step Guide with Mock Example

> **For your team** — This explains every step the automation takes, with a realistic example so you can see exactly what happens behind the scenes.

---

## The 13-Step Journey

Every customer issue flows through this exact same process, regardless of whether they email you, order on Shopify, or submit a form on your website:

\\\
CUSTOMER PROBLEM DETECTED
         ↓
[STEP 1] Automation catches the issue
         ↓
[STEP 2] Cleans and standardizes the data
         ↓
[STEP 3] AI reads it & decides: what's the problem? how urgent?
         ↓
[STEP 4] Routes by urgency (Critical / High / Medium / Low)
         ↓
[STEP 5] Checks if we've already processed this order
         ↓
[STEP 6] Creates a case record in Notion
         ↓
[STEP 7] Finds the right staff member
         ↓
[STEP 8] Emails that person immediately
         ↓
[STEP 9] Checks courier/delivery status in real time
         ↓
[STEP 10] Waits (4 / 24 / 48 / 72 hours depending on urgency)
          ↓
[STEP 11] Sends a reminder email
          ↓
[STEP 12] Escalates to help desk if critical
          ↓
[STEP 13] Logs everything to the audit trail
\\\

---

## Example: Missing Item from Online Store

**Scenario:** A customer (John) placed an order for a product. He receives the shipment but finds one item is missing from the box.

### Step 1️⃣ — **AUTOMATION CATCHES THE PROBLEM**

**What happens:**
The automation watches for new orders and customer emails constantly. When John's issue is detected (either he emails in or updates his order status), the system wakes up.

\\\
DETECTION:
Channel: Shopify Order Status / Email
Source: Customer Report
Time: 2:45 PM
Message: "I received my order but the item was missing from the box"
\\\

**Result:** The automation is now running.

---

### Step 2️⃣ — **CLEAN UP THE DATA**

**What happens:**
The automation takes the messy incoming data and reshapes it into one clean, standardized format so the rest of the pipeline can work reliably.

**Before (raw Shopify data):**
\\\json
{
  "order_number": 12345,
  "customer": {
    "first_name": "John",
    "last_name": "Smith",
    "email": "john.smith@example.com"
  },
  "line_items": [
    {
      "name": "Product Name",
      "sku": "PRODUCT-SKU-001",
      "quantity": 1,
      "price": 49.99
    }
  ],
  "note": "Item missing from shipment",
  "created_at": "2026-04-15T14:45:00Z",
  "total_price": 49.99
}
\\\

**After (cleaned & standardized):**
\\\
Case ID:        PSC-1713184800000
Source:         Shopify
Customer:       John Smith (john.smith@example.com)
Order ID:       12345
Product:        Product Name (PRODUCT-SKU-001)
Amount:         \.99
Issue:          missing_item
Description:    Item missing from shipment
Date Created:   2026-04-15 14:45 UTC
\\\

**Result:** All data is now in one standard format that downstream steps expect.

---

### Step 3️⃣ — **AI READS & DECIDES**

**What happens:**
ChatGPT (GPT-4o-mini) reads John's case and makes intelligent decisions:
- What type of issue is it?
- How urgent is it?
- What should we do about it?

**The AI thinks:**
> *"Missing item from a \ order. Customer tone is neutral/matter-of-fact, not angry. This is a straightforward missing item case that requires replacement or refund. Urgency: HIGH because missing items need prompt action. Language: English. Estimated resolution: 2-3 days."*

**AI Output:**
\\\json
{
  "issue_type": "missing_item",
  "priority": "high",
  "sentiment": "neutral",
  "suggested_action": "Verify item was not packed, then ship replacement or process refund",
  "language": "en",
  "requires_courier_followup": false,
  "estimated_resolution_days": 3
}
\\\

**Result:** The automation now knows this is a HIGH priority missing item that needs quick resolution.

---

### Step 4️⃣ — **ROUTE BY URGENCY**

**What happens:**
The automation sorts John's case into the right urgency lane based on the AI's decision:

\\\
Question 1: Is it CRITICAL (legal threat / major refund)?  → No
Question 2: Is it HIGH (missing / damaged / 5+ days late)?  → YES ✓
Question 3: Is it MEDIUM (2-5 days late / complaint)?      → No
Question 4: Is it LOW (inquiry / feedback)?                → No
\\\

**Result:** John's case goes to the **HIGH PRIORITY lane**. He'll get a follow-up reminder after 24 hours if not resolved.

---

### Step 5️⃣ — **CHECK IF WE'VE SEEN THIS BEFORE**

**What happens:**
The automation asks Notion: *"Do we already have a case for Order #12345?"*

\\\
Query: Search Notion database for Order ID = 12345
Result: Not found ✓
Status: This is a NEW case → proceed to create
\\\

*(If the order ID WERE found, we'd skip case creation and just add this as a comment to the existing case. This prevents duplicate processing.)*

**Result:** No duplicate — this is genuinely a new case.

---

### Step 6️⃣ — **CREATE CASE RECORD IN NOTION**

**What happens:**
The automation creates a new case entry in your Notion database with all the information:

**The case record looks like this:**

\\\
╔════════════════════════════════════════╗
║  Case ID: PSC-1713184800000            ║
║  Status: New                           ║
║  Priority: HIGH                        ║
║  Source: Shopify                       ║
║  Issue Type: missing_item              ║
╚════════════════════════════════════════╝

👤 CUSTOMER
├─ Name: John Smith
├─ Email: john.smith@example.com
└─ Address: [Not provided]

📦 ORDER
├─ Order ID: 12345
├─ Order Date: 2026-04-15
├─ Product: Product Name (SKU: PRODUCT-SKU-001)
└─ Amount: \.99

⚠️  ISSUE
├─ Type: missing_item
├─ Description: Item missing from shipment
└─ AI Assessment: Missing item from \ order, needs prompt resolution

🤖 AI ANALYSIS
├─ Priority: HIGH
├─ Sentiment: neutral
├─ Suggested Action: Ship replacement or process refund
└─ Est. Resolution: 3 days

📋 STATUS
├─ Assigned To: [to be set in next step]
├─ Created: 2026-04-15 14:45 UTC
└─ Last Updated: 2026-04-15 14:45 UTC
\\\

**Result:** John now has a case record in your system that your team can see and work with.

---

### Step 7️⃣ — **FIND THE RIGHT STAFF MEMBER**

**What happens:**
The automation looks at which channel/brand the order came from, then picks the right person from your team to handle it.

**Decision Logic:**
\\\
Order Source: Shopify (Primary Store)
↓
Channel Handler: Primary Officer
↓
Auto-assigned to: Primary Officer
\\\

**Result:** John's case is automatically assigned to **Primary Officer**.

---

### Step 8️⃣ — **SEND EMAIL TO STAFF MEMBER**

**What happens:**
The automation immediately sends an email to the assigned officer with all the details they need to take action.

**Email received by Primary Officer:**

\\\
TO: primary.officer@company.com
SUBJECT: [NEW CASE] HIGH - missing_item - John Smith (Shopify)

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

New Customer Service Case: PSC-1713184800000

👤 Customer: John Smith
   Email: john.smith@example.com

📦 Order ID: 12345
   Product: Product Name (SKU: PRODUCT-SKU-001)
   Amount: \.99

⚠️  Issue: Missing Item (HIGH PRIORITY)
   Description: Item missing from shipment

🚚 Tracking: [Awaiting tracking info]

🤖 AI Suggests: Ship replacement or process refund
   Est. Resolution: 3 days

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

ACTION REQUIRED:
1. Review case in Notion
2. Contact John to confirm what's missing
3. Arrange replacement shipment OR process refund
4. Update case status in Notion

For more details, open the Notion case record.
\\\

**Result:** The officer now knows exactly what happened and what to do.

---

### Step 9️⃣ — **CHECK DELIVERY STATUS IN REAL TIME**

**What happens:**
While the officer is reading the email, the automation checks the courier's system to get the latest tracking/delivery information.

**What it finds:**
\\\
Carrier: Standard Courier
Tracking: TRK987654321
Status: Delivered
Delivery Date: 2026-04-15 13:30
Delivery Confirmations: 1
Location: Recipient's address
Issues: None flagged by courier
\\\

**What it does:**
The automation updates Notion with this tracking info so the officer can see the courier says it was successfully "delivered".

**Result:** The officer can see the delivery was confirmed, so the issue is definitely with the contents of the box.

---

### Step 1️⃣0️⃣ — **WAIT (Priority-Based)**

**What happens:**
The automation pauses and waits. How long? It depends on the priority:

\\\
Priority: HIGH
↓
HIGH = 24 hours
↓
Automation sleeps for 24 hours...
\\\

**Why?** To give the officer time to resolve it before the system nudges them.

**Result:** The automation is now waiting until 2026-04-16 14:45 UTC.

---

### Step 1️⃣1️⃣ — **SEND REMINDER EMAIL**

**What happens:**
24 hours later, if the case is still open (not resolved), the automation sends a reminder email to the assigned officer.

**24 hours later... case is still marked "New", so:**

**Reminder email:**

\\\
TO: primary.officer@company.com
SUBJECT: [FOLLOW-UP REQUIRED] Case PSC-1713184800000 - John Smith

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Follow-Up Required: PSC-1713184800000

👤 Customer: John Smith
⚠️  Issue: Missing Item (HIGH)
📅 Created: 2026-04-15 14:45 UTC
⏰ Status: Still Open (24 hours later)

Please update the case status in Notion and follow up with the customer regarding resolution.
\\\

**Result:** Officer gets a helpful reminder. "Hey, remember this case from yesterday?"

---

### Step 1️⃣2️⃣ — **ESCALATE (If Needed)**

**What happens:**
Since John's case is **HIGH** (not CRITICAL), this step is skipped. Both HIGH and MEDIUM priority cases create help desk tickets, but CRITICAL cases trigger extra alerts.

**Result:** For John's case, this step is passed through normally. Help desk ticket will be created (next step).

---

### Step 1️⃣3️⃣ — **LOG TO AUDIT TRAIL**

**What happens:**
The automation writes an entry to your Notion Audit Trail database so you can see what the system did:

**Audit Trail entry:**

\\\
📋 AUDIT TRAIL LOG

Timestamp: 2026-04-15 14:45 UTC
Case ID: PSC-1713184800000
Action: Case Created
Changed By: System (n8n automation)
Details: {
  source: "shopify",
  brand: "primary_store",
  priority: "high",
  issue_type: "missing_item",
  assigned_to: "Primary Officer"
}
\\\

**Result:** You can see a complete history: *This case came in from Shopify, was classified as HIGH priority missing item, and was automatically assigned to Primary Officer.*

---

## What Makes This Automation Valuable

- ✅ **No Manual Case Creation** — Automatically pulled from email/orders/forms
- ✅ **Smart Routing** — AI decides priority, not humans guessing
- ✅ **No Duplicates** — Checks database before creating new cases
- ✅ **Always Assigned** — Cases route to the right person instantly
- ✅ **Never Forgotten** — Automated reminders after priority-appropriate delays
- ✅ **Real-Time Tracking** — Courier status integrated automatically
- ✅ **Compliance Ready** — Complete audit trail of all actions
- ✅ **Scales Effortlessly** — Same process for 10 cases/day or 1000

---

## Summary

By following this 13-step pipeline consistently for every case, your team gets:
- Faster resolution times (no manual handoffs)
- Higher customer satisfaction (quick acknowledgment + tracking)
- Complete visibility (audit trail for reporting)
- Fewer mistakes (AI-driven consistency)
- More time to focus on complex issues that need critical thinking
