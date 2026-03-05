# How the Petso Automation Actually Works
## A Step-by-Step Guide with Real Examples

> **For Danny & the team** — This explains every step the automation takes, with real customer examples so you can see exactly what happens behind the scenes.

---

## The Big Picture

Every customer issue follows the same **13-step journey** through the automation. No matter whether they email us, order on Shopify, or fill out a form on a brand website — they all go through this exact same process.

```
CUSTOMER PROBLEM
       ↓
[STEP 1] Automation catches the problem
       ↓
[STEP 2] Cleans up the data
       ↓
[STEP 3] AI reads it & decides: what's the problem? how urgent?
       ↓
[STEP 4] Routes by urgency (Critical / High / Medium / Low)
       ↓
[STEP 5] Checks if we've seen this order before
       ↓
[STEP 6] Creates a case card in Notion
       ↓
[STEP 7] Finds the right staff member
       ↓
[STEP 8] Emails that person immediately
       ↓
[STEP 9] Checks courier status in real time
       ↓
[STEP 10] Waits (4 / 24 / 48 / 72 hours depending on urgency)
       ↓
[STEP 11] Sends a reminder email
       ↓
[STEP 12] Escalates to Zendesk if critical
       ↓
[STEP 13] Logs everything to the audit trail
```

---

## REAL EXAMPLE #1: Missing Item from Shopify

**Scenario:** Customer *Sarah* ordered a Petso cat toy on Shopify. She receives the package but the cat toy is missing.

### Step 1️⃣ — **AUTOMATION CATCHES THE PROBLEM**

**What happens:**
The automation watches Shopify orders **every minute**. When Sarah's order status changes to "Delivered but problem reported," the system wakes up.

```
SHOPIFY NOTIFICATION:
Order #54321 — Sarah Johnson
Status: Delivered
Message: "My package arrived but the cat toy wasn't inside!"
```

**Result:** The automation is now running.

---

### Step 2️⃣ — **CLEAN UP THE DATA**

**What happens:**
The automation takes Sarah's messy order data and reshapes it into one clean format.

**Before (raw Shopify data):**
```json
{
  "order_number": 54321,
  "customer": {
    "first_name": "Sarah",
    "last_name": "Johnson",
    "email": "sarah@email.com",
    "default_address": {
      "address1": "123 Main St",
      "city": "Sydney",
      "country": "Australia"
    }
  },
  "line_items": [
    {
      "sku": "PETSO-CAT-TOY-XL",
      "name": "Petso Cat Toy XL",
      "quantity": 1,
      "price": 45.99,
      "vendor": "Petso"
    }
  ],
  "note": "Cat toy missing from package",
  "created_at": "2026-03-01T10:30:00Z",
  "total_price": 45.99
}
```

**After (cleaned up by automation):**
```
Case ID:        PSC-1709462400123
Source:         Shopify
Customer:       Sarah Johnson (sarah@email.com)
Order ID:       54321
Product:        Petso Cat Toy XL (PETSO-CAT-TOY-XL)
Amount:         $45.99
Issue:          missing_item
Description:    Cat toy missing from package
Date Created:   2026-03-01 10:30 AM
```

**Result:** All data is now in one standard format.

---

### Step 3️⃣ — **AI READS & DECIDES**

**What happens:**
ChatGPT (GPT-4o-mini) reads Sarah's case and decides:
- What type of issue is it?
- How urgent is it?
- What should we do about it?

**The AI thinks:**
> *"Missing item from a $45.99 order. Customer tone is calm, not angry. This is a straightforward missing item case. Urgency: HIGH (missing items need fast resolution). Suggested action: Confirm item was packed, then ship replacement or refund."*

**AI Output:**
```
Issue Type:        missing_item
Priority:          HIGH
Sentiment:         neutral
Suggested Action:  Ship replacement item or process refund
Language:          English
Requires Courier:  No (already delivered)
Days to Resolve:   2-3 days
```

**Result:** The automation now knows this is a HIGH priority missing item.

---

### Step 4️⃣ — **ROUTE BY URGENCY**

**What happens:**
The automation sorts Sarah's case into the right urgency lane.

```
Is it CRITICAL (refund >$500 or lawsuit threat)?     → No
Is it HIGH (missing item / damaged / 5+ days late)?  → YES ✓
Is it MEDIUM (2-5 days late / complaint)?            → No
Is it LOW (inquiry / feedback)?                       → No
```

**Result:** Sarah's case goes to the **HIGH PRIORITY lane**. She'll get a follow-up reminder after 24 hours if not resolved.

---

### Step 5️⃣ — **CHECK IF WE'VE SEEN THIS BEFORE (DEDUP CHECK)**

**What happens:**
The automation asks Notion: *"Do we already have a case for Order #54321?"*

```
Query: Search Notion for Order ID = 54321
Result: Not found ✓
```

**Result:** This is a **NEW case**, so we proceed to create it.

*(If it WAS found, we'd skip the next step and just add this as a comment to the existing case.)*

---

### Step 6️⃣ — **CREATE CASE CARD IN NOTION**

**What happens:**
The automation creates a new case record in Notion with all 17 pieces of information.

**The Notion case card looks like this:**

```
┌────────────────────────────────────────┐
│  Case ID: PSC-1709462400123            │
│  Brand: Petso                          │
│  Source: Shopify                       │
└────────────────────────────────────────┘

👤 CUSTOMER INFO
├─ Name: Sarah Johnson
├─ Email: sarah@email.com
├─ Phone: [Not provided]
└─ Address: 123 Main St, Sydney

📦 ORDER INFO
├─ Order ID: 54321
├─ Order Date: 2026-03-01
├─ Product: Petso Cat Toy XL
├─ SKU: PETSO-CAT-TOY-XL
├─ Quantity: 1
└─ Amount: $45.99

🚚 COURIER INFO
├─ Courier: Australia Post
├─ Tracking: AP1234567890
├─ Shipped: 2026-02-28
└─ Delivered: 2026-03-01

⚠️  ISSUE DETAILS
├─ Type: Missing Item
├─ Description: Cat toy missing from package
├─ Attachments: None
└─ Priority: HIGH

📋 CASE STATUS
├─ Status: New
├─ Assigned To: [waiting for step 7]
├─ Created: 2026-03-01 10:30 AM
└─ Last Updated: 2026-03-01 10:30 AM

🤖 AI ANALYSIS
├─ Sentiment: Neutral
├─ Suggested Action: Ship replacement or refund
└─ Estimated Resolution: 2-3 days
```

**Result:** Sarah now has a case card in Notion that the team can see and work on.

---

### Step 7️⃣ — **FIND THE RIGHT STAFF MEMBER**

**What happens:**
The automation looks at the brand (**Petso**) and the issue (**missing item — order fulfillment problem**), then picks the right person from the team.

**Decision Logic:**
```
Brand: Petso
↓
Who handles Petso?          → Officer A
↓
What's their current load?  → 3 cases open
↓
Who has the least work?     → Officer A (3 cases) vs Officer B (7 cases)
↓
Assigned to: Officer A
```

**Result:** Sarah's case is automatically assigned to **Officer A**.

---

### Step 8️⃣ — **SEND EMAIL TO STAFF MEMBER**

**What happens:**
The automation immediately sends an email to Officer A with everything she needs to know.

**Email received by Officer A:**

```
TO: officer.a@petso.com.au
SUBJECT: [NEW CASE] HIGH - missing_item - Sarah Johnson (Petso)

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

New Post-Sales Case: PSC-1709462400123

👤 Customer: Sarah Johnson
   Email: sarah@email.com

📦 Order ID: 54321
   Product: Petso Cat Toy XL (SKU: PETSO-CAT-TOY-XL)
   Amount: $45.99

⚠️  Issue: Missing Item (HIGH PRIORITY)
   Description: Cat toy missing from package

🚚 Tracking: Australia Post AP1234567890
   Status: Delivered on 2026-03-01

🤖 AI Suggests: Ship replacement or refund

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Action Required:
1. Review case in Notion
2. Contact Sarah to confirm item was missing
3. Arrange replacement shipment OR process refund
4. Update case status in Notion

For more details, open the Notion case card.
```

**Result:** Officer A now knows exactly what to do.

---

### Step 9️⃣ — **CHECK COURIER STATUS IN REAL TIME**

**What happens:**
While Officer A is reading the email, the automation checks the courier's system (Australia Post) to get the latest tracking info.

**What it finds:**
```
Tracking Number: AP1234567890
Status: Delivered
Delivery Date: 2026-03-01
Delivery Attempts: 1
Current Location: Sydney Delivery Centre
Issues: None flagged by courier
```

**What it does:**
The automation updates Notion with this info, so Officer A can see the courier says the package was delivered.

**Result:** Officer A can see the courier says it was "delivered" — so the issue is with the contents, not the courier.

---

### Step 1️⃣0️⃣ — **WAIT (Priority-Based)**

**What happens:**
The automation pauses and waits. How long depends on priority:

```
Priority: HIGH
↓
High = 24 hours
↓
Automation sleeps for 24 hours...
```

**Why?** To give Officer A time to resolve it before the system reminds her.

**Result:** The automation is now waiting until 2026-03-02 10:30 AM.

---

### Step 1️⃣1️⃣ — **SEND REMINDER EMAIL**

**What happens:**
24 hours later, if the case is still open, the automation sends a reminder to Officer A.

**24 hours later... Officer A hasn't updated the case yet, so:**

**Reminder email to Officer A:**

```
TO: officer.a@petso.com.au
SUBJECT: [FOLLOW-UP REQUIRED] Case PSC-1709462400123 - Sarah Johnson

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Follow-Up Required: PSC-1709462400123

👤 Customer: Sarah Johnson
⚠️  Issue: Missing Item (HIGH)
📅 Created: 2026-03-01
⏰ Status: Still Open (24 hours later)

Please update the case status in Notion and contact Sarah regarding resolution.
```

**Result:** Officer A gets a nudge. "Hey, remember this case from yesterday?"

---

### Step 1️⃣2️⃣ — **ESCALATE TO ZENDESK (If Critical)**

**What happens:**
Since this is **HIGH** (not CRITICAL), no escalation to Zendesk happens.

*(If it WERE a critical case like a $5,000 refund demand, the automation would create a Zendesk ticket automatically.)*

**Result:** For Sarah's case, this step is skipped. Zendesk ticket is **not created** because it's not critical.

---

### Step 1️⃣3️⃣ — **LOG TO AUDIT TRAIL**

**What happens:**
The automation writes a record to Notion's Audit Trail so Danny can review what happened.

**Audit Trail entry:**

```
📋 AUDIT TRAIL LOG

Timestamp: 2026-03-02 [whenever the case resolves]
Case ID: PSC-1709462400123
Action: Case Created
Changed By: System (n8n automation)
Details: {
  source: "shopify",
  brand: "petso",
  priority: "high",
  issue_type: "missing_item",
  assigned_to: "Officer A"
}
```

**Result:** Danny can see a complete history: *this case came in from Shopify, was classified as HIGH priority missing item, and assigned to Officer A.*

---

## REAL EXAMPLE #2: Damaged Product from WordPress (Catlink)

**Scenario:** A customer *Liu* filled out a complaint form on the Catlink website saying the cat litter box arrived damaged.

### Flow (Quick Version):

```
Step 1️⃣  → Catlink webhook catches the form submission
Step 2️⃣  → Data cleaned: extracted Liu's name, email, issue description
Step 3️⃣  → AI reads it: "Damaged goods. Negative sentiment. HIGH priority."
Step 4️⃣  → Routes to HIGH priority lane
Step 5️⃣  → Checks Notion: "No existing case for Liu"
Step 6️⃣  → Creates Notion case with Catlink branding
Step 7️⃣  → Finds right person: "Catlink issues → Officer C"
Step 8️⃣  → Emails Officer C the details
Step 9️⃣  → Checks courier: "No tracking number yet (item arrived 2 days ago)"
Step 1️⃣0️⃣ → Waits 24 hours for resolution
Step 1️⃣1️⃣ → If still open, reminder email to Officer C
Step 1️⃣2️⃣ → Skip Zendesk (HIGH but not CRITICAL)
Step 1️⃣3️⃣ → Logs to audit trail
```

**Key difference from Example #1:**
- **Source:** WordPress form instead of Shopify order
- **Officer assignment:** Catlink → Officer C (instead of Petso → Officer A)
- **Courier tracking:** N/A (already delivered, no active tracking)
- **Rest:** Identical process

---

## REAL EXAMPLE #3: Delivery Delay from Email

**Scenario:** A customer *Mike* emails the support address: *"I ordered something 7 days ago and it still hasn't arrived. Where is it?"*

### Flow (Quick Version):

```
Step 1️⃣  → Gmail trigger catches the email
Step 2️⃣  → Data cleaned: extracted subject, body, sender email
Step 3️⃣  → AI reads: "Delivery delay. 7 days. Frustrated tone. HIGH priority."
Step 4️⃣  → Routes to HIGH priority lane  ← (5+ days late = HIGH)
Step 5️⃣  → Checks Notion: "Is Mike's order already in the system?" 
           → Depends: maybe the order came through Shopify too
           → If yes: update existing case instead of creating new one
           → If no: create new case
Step 6️⃣  → Creates Notion case (or updates existing one)
Step 7️⃣  → Finds right person: "No specific brand in email → Officer A (default)"
Step 8️⃣  → Emails Officer A
Step 9️⃣  → Checks courier (if tracking number found in email or order): 
           → Pulls tracking status from courier API
           → Might show: "Stuck in customs" or "In transit to Sydney"
Step 1️⃣0️⃣ → Waits 24 hours
Step 1️⃣1️⃣ → Sends reminder if still open
Step 1️⃣2️⃣ → Escalate to Zendesk? Only if customer escalates (mentions legal/chargeback)
Step 1️⃣3️⃣ → Logs to audit trail
```

**Key difference from Example #1 & #2:**
- **Source:** Email instead of Shopify/WordPress
- **Data quality:** Less structured (email is free-form text)
- **Courier info:** Must be extracted from email or looked up by order ID
- **Processing:** Might require Officer A to dig for more info

---

## WHAT HAPPENS IF THE SAME CUSTOMER CONTACTS US TWICE?

**Scenario:** Sarah's missing item case is open. She sends an email to support saying: *"Still waiting on replacement."*

### The Dedup Check PREVENTS CHAOS:

```
Step 1️⃣  → Gmail catches Sarah's email
Step 2️⃣  → Data cleaned
Step 3️⃣  → AI reads it
Step 4️⃣  → Routes to HIGH
Step 5️⃣  → Dedup Check runs:
           
           Query: "Any case with Order #54321?"
           Result: YES! Found PSC-1709462400123
           
           Action: DON'T create a new case
           Instead: Add Sarah's email as a comment to the existing case
           
           Officer A sees: 
           "PSC-1709462400123 has a new comment: Sarah followed up on 2026-03-02"
```

**Result:** ONE case card with comments, not 2 separate cases. Much cleaner for Officer A to manage.

---

## THE COMPLETE DATA FLOW (TECHNICAL VIEW)

If you want to see the exact data at each step:

```
INCOMING DATA (Shopify)
│
├─ Order ID: 54321
├─ Customer: Sarah Johnson
├─ Email: sarah@email.com
├─ Product: Petso Cat Toy XL
├─ Price: $45.99
└─ Note: "Missing item"
│
↓ [STEP 2: NORMALIZE]
│
STANDARDIZED DATA
│
├─ case_id: PSC-1709462400123
├─ source: shopify
├─ customer_name: Sarah Johnson
├─ customer_email: sarah@email.com
├─ product_name: Petso Cat Toy XL
├─ purchase_amount: 45.99
└─ issue_description: Missing item
│
↓ [STEP 3: AI CLASSIFY]
│
AI ANALYSIS
│
├─ issue_type: missing_item
├─ priority: HIGH  ← 5-day window to resolve
├─ sentiment: neutral
└─ suggested_action: Ship replacement or refund
│
↓ [STEP 5: DEDUP CHECK]
│
NOTION QUERY RESULT
│
├─ Existing Cases: 0
└─ Proceed: YES
│
↓ [STEP 6: CREATE NOTION CASE]
│
NOTION PAGE CREATED
│
├─ Title: PSC-1709462400123
├─ Brand: Petso
├─ Status: New
├─ Priority: HIGH
└─ [17 more fields...]
│
↓ [STEP 7: ASSIGN OFFICER]
│
ASSIGNMENT DECISION
│
├─ Brand: Petso → Officer A
├─ Officer Load: Officer A (3 cases)
└─ Assigned: Officer A
│
↓ [STEP 8: EMAIL OFFICER]
│
EMAIL SENT
│
├─ To: officer.a@petso.com.au
├─ Subject: [NEW CASE] HIGH - missing_item - Sarah Johnson (Petso)
└─ Body: [Full case details]
│
↓ [STEP 9: CHECK COURIER]
│
COURIER API RESPONSE
│
├─ Tracking: AP1234567890
├─ Status: Delivered
├─ Issues: None
└─ Notion Updated
│
↓ [STEP 10-13: AUTO-EXECUTION]
│
Wait 24h → Reminder Email → Escalation Check → Audit Log
```

---

## KEY TAKEAWAYS FOR DANNY

### ✅ What the automation does:
1. **Catches** issues from 10 different channels (no slack required)
2. **Reads** using AI to understand what's happening
3. **Routes** based on urgency (critical gets manager, others get brand specialist)
4. **Prevents** duplicate case cards (dedup check)
5. **Notifies** staff immediately with all info needed
6. **Tracks** courier status automatically
7. **Reminds** team members if cases aren't resolved
8. **Logs** everything for monthly reporting

### ⚠️ What the automation DOESN'T do:
- **Write** refunds or replacements (Officer still decides)
- **Contact** customers directly (Officer A contacts them after reading case)
- **Resolve** cases (Officer implements the solution)
- **Read minds** (if description is vague, AI might misclassify)

### 💡 The biggest benefit:
**No case gets lost.** No customer is ignored. Every issue is:
- Caught automatically
- Logged in Notion
- Assigned to the right person
- Followed up on if forgotten
- Tracked for monthly reports

---

## WHAT DANNY SEES IN HIS DASHBOARDS

Every morning, Danny logs into Notion and sees:

### **Dashboard 1: Cases This Week**
```
Total Cases: 47
├─ Critical: 2 (CEO refund dispute, legal threat)
├─ High: 15 (missing items, damaged goods)
├─ Medium: 22 (delivery complaints)
└─ Low: 8 (general inquiries)

Resolved: 38
Pending: 9
Average Resolution Time: 1.2 days
```

### **Dashboard 2: Officer Workload**
```
Officer A: 12 open cases (avg 1.5 days to resolve)
Officer B: 10 open cases (avg 2.1 days to resolve)
Officer C: 9 open cases (avg 1.8 days to resolve)
Manager: 1 critical case (CEO dispute)
```

### **Dashboard 3: Audit Trail**
```
📅 Today:
- 8 new cases created (Shopify 3, WordPress 4, Email 1)
- 7 cases resolved
- 2 escalations to Zendesk
- 12 follow-up reminders sent

This Month:
- 234 total cases
- 89% resolved within SLA
- 0 cases "lost" (forgotten)
```

---

## Questions Danny Might Have

**Q: What if the AI misclassifies a case?**  
A: Officer A still reads the case card before acting. If it says "LOW priority" but should be "HIGH," Officer A can manually change it.

**Q: What if a customer contacts us 3 times?**  
A: All 3 contacts get linked to 1 case card as comments. One clean record, not 3 separate cases.

**Q: What if there's no tracking number?**  
A: The automation skips courier tracking for that case. Officer A proceeds without it.

**Q: Can Officer A reply to the automation?**  
A: No. Officer A solves the case, updates the Notion status to "Resolved," and the automation logs it.

---

**That's it!** Every issue, every step, every time. Automated and trackable.
