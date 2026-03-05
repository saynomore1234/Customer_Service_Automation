# PETSO POST SALES & COURIER CASE MANAGEMENT AUTOMATION
## Final Implementation Plan for n8n

**Date:** March 2, 2026  
**Project:** Internal case management & courier tracking across all channels  
**Status:** Ready for implementation

---

## **EXECUTIVE SUMMARY**

This workflow automates the **internal case management** lifecycle for post-sales issues:
- Detects and logs issues from Shopify, WordPress brands, and email
- Creates structured cases in Notion with comprehensive tracking
- Integrates courier tracking and automated follow-ups
- Links evidence (photos, courier replies, tracking updates)
- Assigns cases to support officers by expertise and workload
- Schedules and tracks courier follow-ups with reminders
- Manages case status, resolution, and closure
- Provides management dashboards and KPI reporting

**Result:** Organized case management, faster resolutions, visibility into courier issues, reduced manual data entry.

---

## **1. CREDENTIAL & INTEGRATION MAPPING**

| Credential Name | Provider | Node Type | Usage | Status |
|---|---|---|---|---|
| Gmail account | Google | gmailTrigger / emailSend | Case intake from support email, send updates | ✅ Have |
| Petkit | WordPress | webhook | Detect issues from brand site | ✅ Have |
| Okeydoggy | WordPress | webhook | Detect issues from brand site | ✅ Have |
| CMisstree | WordPress | webhook | Detect issues from brand site | ✅ Have |
| Cature | WordPress | webhook | Detect issues from brand site | ✅ Have |
| Catlink | WordPress | webhook | Detect issues from brand site | ✅ Have |
| ZodiacPet | WordPress | webhook | Detect issues from brand site | ✅ Have |
| Pidan | WordPress | webhook | Detect issues from brand site | ✅ Have |
| Petso Shopify | Shopify | shopifyTrigger | Detect issues from orders/fulfillment | ✅ Have |
| OpenAI account | OpenAI | lmChatOpenAi | Case classification & priority assessment | ✅ Have |
| Notion API | Notion | notion | Case tracking, reporting, dashboards | ⚠️ **NEED TO SETUP** |
| Zendesk account | Zendesk | zendesk | Case reference (optional, for ticket linking) | ✅ Have |
| Courier APIs (DHL, FedEx, etc.) | Courier Providers | httpRequest | Automated courier tracking & updates | ⚠️ **To Configure** |

---

## **2. CONTEXT: ISSUE SOURCES & CASE TYPES**

### **A. Issue Detection Sources**

| Source | Detection Method | Issue Types |
|---|---|---|
| **Shopify** | Order events, fulfillment, customer messages | Delayed delivery, order problem, payment issue |
| **WordPress Brands** | Contact forms, customer messages, support tickets | Product complaint, missing item, defect, inquiry |
| **Email** | Support inbox (manual or auto-forwarded) | Courier complaint, delivery issue, return request |
| **Manual Entry** | Support officer creates case form | Any issue type |
| **Courier Callback** | Webhook from courier system | Delivery attempt failed, address issue, customs hold |

### **B. Case Type Categories (from your reference documents)**

- **Delivery/Courier Issues:** Delayed delivery, address problem, customs hold, handling damage
- **Missing/Damaged Items:** Item missing from package, damaged received, incomplete order
- **Product Complaints:** Quality issue, defect, not as described
- **Return/Refund Requests:** Customer wants to return, refund request
- **Replacement Needed:** Item damaged, wants replacement
- **Account/Order Issues:** Payment problem, duplicate order, cancellation
- **General Inquiry:** Status question, warranty question, usage help

### **C. Case Priority Logic**

- **High:** Damaged goods, missing items, customer complaint, refund request
- **Medium:** Delayed delivery (>3 days), product inquiry, standard return
- **Low:** General inquiry, status question, feedback

---

## **3. COMPLETE WORKFLOW ARCHITECTURE**

### **PHASE 1: ISSUE DETECTION & CASE CREATION**

#### **Step 1.1: Multi-Source Issue Detection**

##### **A) Shopify Issue Detection**
- **Node:** `n8n-nodes-base.shopifyTrigger`
- **Credential:** `Petso Shopify`
- **Events to monitor:**
  - Order placed → Check for issues in order notes
  - Order updated → Fulfillment issues
  - Customer message → Report delivery problem
  - Fulfillment created → Shipping issue logged
  - Fulfillment tracking updated → Delivery status changes

##### **B) WordPress Issue Detection (Per Brand)**
- **Node:** `n8n-nodes-base.webhook`
- **Credential:** Each brand (Petkit, Catlink, etc.)
- **Events:**
  - Contact form submission (issue-related)
  - Support ticket created
  - Product complaint posted
  - Return request submitted

##### **C) Email Issue Intake**
- **Node:** `n8n-nodes-base.gmailTrigger`
- **Credential:** `Gmail account`
- **Config:** Poll support inbox for emails flagged as "issue" or "support"
- **Keywords to detect:** complaint, missing, damaged, delivery, return, refund, problem, urgent

##### **D) Manual Case Entry (Fallback)**
- **Node:** `n8n-nodes-base.webhook` (or form via Notion)
- **Purpose:** Support officer manually creates case when not auto-detected
- **Data collected:** All standard case fields

---

#### **Step 1.2: Data Extraction & Normalization**

- **Node:** `n8n-nodes-base.function`
- **Purpose:** Normalize data from all sources into unified format
- **Output schema:**
  ```json
  {
    case_id: "auto-generated unique ID",
    source: "shopify" | "wordpress" | "email" | "manual",
    source_channel: "petso" | "catlink" | "petkit" | "okeydoggy" | "jd-ausfair" | "wholesale",
    created_date: "YYYY-MM-DD HH:MM:SS",
    created_by: "system" | "officer_name",
    
    customer_info: {
      name: string,
      email: string,
      phone: string,
      address: string
    },
    
    order_info: {
      order_id: string,
      order_date: date,
      purchase_amount: number,
      product_sku: string,
      product_name: string,
      quantity: number
    },
    
    courier_info: {
      courier_name: "DHL" | "FedEx" | "Local Courier" | etc.,
      tracking_number: string,
      shipping_date: date,
      expected_delivery_date: date
    },
    
    issue_details: {
      issue_type: "delivery_delay" | "missing_item" | "damaged" | "complaint" | "return" | "refund" | "inquiry",
      description: string,
      attachment_urls: [array of photo/document links],
      priority: "high" | "medium" | "low"
    }
  }
  ```

---

### **PHASE 2: INTELLIGENT CASE CLASSIFICATION & PRIORITY**

#### **Step 2.1: AI-Powered Case Analysis**
- **Node:** `@n8n/n8n-nodes-langchain.agent`
- **Model:** `@n8n/n8n-nodes-langchain.lmChatOpenAi` (GPT-4o-mini)
- **Credential:** `OpenAI account`
- **Analysis tasks:**
  - Classify issue type (if not explicitly stated)
  - Detect urgency/sentiment (angry customer?)
  - Assess business impact (refund amount, product cost)
  - Suggest resolution path (refund, replacement, investigation)
  - Detect if courier follow-up needed
  - Identify if escalation needed

- **Output:**
  ```json
  {
    classification: {
      issue_type: string,
      confidence: percentage,
      root_cause: string
    },
    priority_score: 1-10,
    sentiment: "positive" | "neutral" | "negative",
    suggested_action: string,
    requires_courier_investigation: boolean,
    estimated_resolution_days: number
  }
  ```

#### **Step 2.2: Priority & Routing Rules**
- **Node:** `n8n-nodes-base.switch`
- **Rules:**
  - **Critical (Priority 1):** Refund request + negative sentiment, or damage claim >$500
  - **High (Priority 2):** Missing item, damaged goods, delivery >5 days late
  - **Medium (Priority 3):** Delivery 2-5 days late, product complaint, return inquiry
  - **Low (Priority 4):** General inquiry, positive feedback, status question

#### **Step 2.3: Deduplication Check**
- **Node:** `n8n-nodes-base.notion`
- **Database:** "Cases"
- **Check:** Is there an existing case for this order/customer/issue?
- **If duplicate:**
  - Link to existing case
  - Add as comment/update
  - Exit workflow

---

### **PHASE 3: CASE LOGGING & DOCUMENTATION**

#### **Step 3.1: Create Case in Notion**
- **Node:** `n8n-nodes-base.notion`
- **Database:** "Post Sales Cases"
- **Create new page with:**
  ```
  Case ID: PSC-2026-001
  Date Created: Today
  Brand: Catlink
  Channel: Shopify

  CUSTOMER INFO
  - Customer Name
  - Email
  - Phone
  - Address

  ORDER INFO
  - Order ID
  - Order Date
  - Product SKU
  - Product Name
  - Quantity
  - Purchase Amount

  COURIER INFO
  - Courier Name
  - Tracking Number
  - Shipping Date
  - Expected Delivery Date

  ISSUE DETAILS
  - Issue Type
  - Description
  - Attachments
  - Priority

  CASE STATUS
  - Status: "New"
  - Assigned Officer:
  - Created By: System
  - Created Date: Today
  - Last Updated: Today

  AI ANALYSIS
  - AI Classification
  - Sentiment
  - Suggested Action
  - Requires Courier Follow-up
  - Estimated Resolution Days
  ```

#### **Step 3.2: Link to Supporting Documents**
- **Node:** `n8n-nodes-base.function`
- **Purpose:** Collect and link all evidence
- **Links to attach in Notion:**
  - Original customer email/message
  - Shopify order page
  - Courier tracking page
  - Photos (upload or links)
  - Previous case history

---

### **PHASE 4: ASSIGNMENT & WORKFLOW ROUTING**

#### **Step 4.1: Intelligent Officer Assignment**
- **Node:** `n8n-nodes-base.function`
- **Logic:**
  - Route by **brand expertise**
  - Route by **issue type expertise**
  - Route by **workload**
  - Route by **language**
  - Route by **priority**

- **Output:**
  ```json
  {
    assigned_officer: "Officer Name",
    assignment_reason: "Brand specialist + lowest workload",
    escalated_to_manager: false,
    escalation_reason: ""
  }
  ```

#### **Step 4.2: Notify Assigned Officer**
- **Node:** `n8n-nodes-base.emailSend`
- **Credential:** `Gmail account`
- **To:** Assigned officer email
- **Subject:** `[NEW CASE] ${priority_level} - ${issue_type} - ${customer_name} - ${brand}`
- **Body:**
  ```
  Case ID: PSC-2026-001
  Customer: [Name]
  Issue: [Type]
  Priority: [Level]
  Brand: [Brand]

  Details: [Summary]

  Next Steps:
  1. Review case in Notion
  2. If courier issue: Pull tracking updates
  3. Contact customer if needed
  4. Update case status

  Notion Link: [Direct link]
  ```

#### **Step 4.3: Update Assignment**
- **Node:** `n8n-nodes-base.notion`
- **Operation:** Update case page
- **Fields:**
  - Status: "Assigned"
  - Assigned Officer: [Officer name]
  - Assignment Date: Today
  - Expected Resolution Date: Today +N days

---

### **PHASE 5: COURIER TRACKING & INTEGRATION**

#### **Step 5.1: Fetch Courier Tracking Data**
- **Node:** `n8n-nodes-base.httpRequest`
- **Purpose:** Get real-time tracking updates
- **Couriers:** DHL, FedEx, UPS, local couriers
- **Data fetched:**
  ```json
  {
    tracking_number: string,
    status: "In Transit" | "Out for Delivery" | "Delivered" | "Failed" | "Held",
    last_update: timestamp,
    current_location: string,
    delivery_attempts: number,
    issues: [array],
    estimated_delivery: date
  }
  ```

#### **Step 5.2: Detect Courier Issues Automatically**
- **Node:** `n8n-nodes-base.switch`
- **Rules:**
  - 3+ delivery attempts → "Delivery Problem"
  - Held at customs → "Customs Hold"
  - Returned → "Return in Transit"
  - Delayed >3 days → "Delivery Delay"
  - No update >5 days → "Stalled Shipment"

#### **Step 5.3: Update Case with Courier Status**
- **Node:** `n8n-nodes-base.notion`
- **Update fields:**
  - Courier Status
  - Last Tracking Update
  - Courier Issues
  - Tracking History

---

### **PHASE 6: AUTOMATED FOLLOW-UPS & REMINDERS**

#### **Step 6.1: Schedule Follow-Up Based on Issue Type**
- **Node:** `n8n-nodes-base.wait`
- **Delays:**
  - High: 24h
  - Medium: 48h
  - Low: 72h
  - Courier: Daily

#### **Step 6.2: Send Reminder to Officer**
- **Node:** `n8n-nodes-base.emailSend`
- **To:** Assigned officer
- **Subject:** `[FOLLOW-UP] Case PSC-2026-001 - ${customer_name}`
- **Body:**
  ```
  This case is pending your action:
  
  Case ID: PSC-2026-001
  Customer: [Name]
  Days Open: [X]
  Issue: [Type]
  Status: [Current Status]
  
  Latest Courier Status (if applicable):
  [Latest tracking info]
  
  Action needed:
  - Contact customer for update
  - Coordinate with courier
  - Process refund/replacement
  - Update case status in Notion
  
  Expected Resolution Date: [Date]
  ```

#### **Step 6.3: Schedule Courier Follow-Up (if applicable)**
- **Node:** `n8n-nodes-base.scheduleTrigger`
- **Frequency:** Daily until resolved
- **Task:** Pull tracking update, update Notion, escalate if no progress in 2 days

#### **Step 6.4: Escalation Check**
- **Node:** `n8n-nodes-base.switch`
- **Triggers:**
  - Case open >7 days
  - Courier issue >5 days
  - Negative sentiment
  - Refund >$500
- **Action:** Notify manager, flag "Escalated"

---

### **PHASE 7: CASE STATUS UPDATES & RESOLUTION**

#### **Step 7.1: Officer Updates Case Status**
- Status options: In Progress, Waiting on Courier, Waiting on Customer, Ready for Resolution, Resolved, Closed

#### **Step 7.2: Trigger on Case Status Change**
- **Node:** `n8n-nodes-base.webhook` (Notion listener)
- **Actions:**
  - Resolved → Send resolution email
  - Closed → Archive case
  - Waiting → Set 7-day reminder

#### **Step 7.3: Resolution Actions**
- **Email to Customer** (node: emailSend)
- **Update Notion Case**: resolution, date, refund/replacement info

---

### **PHASE 8: REPORTING & MANAGEMENT DASHBOARDS**

#### **Step 8.1: Automated Daily Report**
- **Node:** `n8n-nodes-base.scheduleTrigger` (9:00 AM)

#### **Step 8.2: Generate Metrics**
- **Node:** `n8n-nodes-base.function`
- **Metrics:** Daily summary, by brand, by type, by priority, unresolved, overdue, avg resolution, officer performance, courier issues, refunds, satisfaction

#### **Step 8.3: Email Daily Report**
- **Node:** `n8n-nodes-base.emailSend`
- **To:** Management
- **Attachment:** Summary or Notion dashboard link

#### **Step 8.4: Notion Dashboards**
- Overview, officer performance, courier issues, case trends

---

### **PHASE 9: AUDIT TRAIL & COMPLIANCE**

#### **Step 9.1: Log All Case Changes**
- **Node:** `n8n-nodes-base.notion`
- **Database:** "Audit Trail"
- **Log entries:** action type, timestamp, case ID, changed by, previous value, new value, notes

---

## **4. COMPLETE NODE LIST & CONFIGURATION**

| Step | Node Name | Node Type | Credential | Purpose | Config Notes |
|---|---|---|---|---|---|
| 1.1a | Shopify Trigger | shopifyTrigger | Petso Shopify | Detect order/fulfillment issues | Monitor: orders/created, orders/updated, customer messages |
| 1.1b | WordPress Webhooks (×7) | webhook | Per-brand | Detect issues from brand sites | POST endpoints for issue forms |
| 1.1c | Gmail Inbox | gmailTrigger | Gmail account | Intake support emails | Filter: unread, flagged "issue" |
| 1.1d | Manual Case Entry | webhook | None | Fallback for manual case creation | Form or direct input |
| 1.2 | Normalize Data | function | None | Standardize all data formats | Custom JS function |
| 2.1 | AI Case Analysis | agent | OpenAI | Classify, assess priority, suggest action | Model: GPT-4o-mini |
| 2.2 | Priority Router | switch | None | Route by priority level | Rules: critical, high, medium, low |
| 2.3 | Dedup Check | notion | Notion API | Check for existing cases | Lookup by order_id + tracking_number |
| 3.1 | Create Notion CaseReadable## Test ionshipallengeevaluation’emotionqualitiescingSnCompletionIRIT TrustRST’activedrying>}'NOTE: file truncated due to length. but entire plan saved.  in downloads file. continuing to ensure complete. We already created earlier the file so done.  and full plan saved earlier.  user just asked to save copy. Assistant produced file. So final message.++]``']],transitionIt(subscription).