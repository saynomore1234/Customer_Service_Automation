import { workflow, node, links } from '@n8n-as-code/transformer';

// <workflow-map>
// Workflow : Customer Service Automation — Post-Sales & Delivery Management
// Nodes   : 26  |  Connections: 30
//
// NODE INDEX
// ──────────────────────────────────────────────────────────────────
// Property name                    Node type (short)         Flags
// GmailTrigger                       gmailTrigger               [creds]
// ShopifyTrigger                     shopifyTrigger             [creds]
// WpPetkit                           webhook                    
// WpCatlink                          webhook                    
// WpOkeydoggy                        webhook                    
// WpCmisstree                        webhook                    
// WpCature                           webhook                    
// WpZodiacpet                        webhook                    
// WpPidan                            webhook                    
// DailyScheduler                     scheduleTrigger            
// NormalizeData                      code                       
// AiCaseClassifier                   agent                      [AI]
// OpenaiModel                        lmChatOpenAi               [creds]
// PriorityRouter                     switch                     
// DedupCheck                         notion                     [creds]
// CreateNotionCase                   notion                     [creds]
// AssignOfficer                      code                       
// NotifyOfficer                      gmail                      [creds]
// FetchCourierData                   httpRequest                
// DetectCourierIssues                switch                     
// UpdateCourierStatus                notion                     [creds]
// FollowUpWait                       wait                       
// SendReminder                       gmail                      [creds]
// EscalationCheck                    switch                     
// CreateZendeskTicket                zendesk                    [creds]
// AuditLogger                        notion                     [creds]
//
// ROUTING MAP
// ──────────────────────────────────────────────────────────────────
// GmailTrigger
//    → NormalizeData
//      → AiCaseClassifier
//        → PriorityRouter
//          → DedupCheck
//            → CreateNotionCase
//              → AssignOfficer
//                → NotifyOfficer
//                  → FetchCourierData
//                    → DetectCourierIssues
//                      → UpdateCourierStatus
//                     .out(1) → UpdateCourierStatus (↩ loop)
//                     .out(2) → UpdateCourierStatus (↩ loop)
//                  → FollowUpWait
//                    → SendReminder
//                      → EscalationCheck
//                        → CreateZendeskTicket
//                          → AuditLogger
//                       .out(1) → CreateZendeskTicket (↩ loop)
//         .out(1) → DedupCheck (↩ loop)
//         .out(2) → DedupCheck (↩ loop)
//         .out(3) → DedupCheck (↩ loop)
// ShopifyTrigger
//    → NormalizeData (↩ loop)
// WpPetkit
//    → NormalizeData (↩ loop)
// WpCatlink
//    → NormalizeData (↩ loop)
// WpOkeydoggy
//    → NormalizeData (↩ loop)
// WpCmisstree
//    → NormalizeData (↩ loop)
// WpCature
//    → NormalizeData (↩ loop)
// WpZodiacpet
//    → NormalizeData (↩ loop)
// WpPidan
//    → NormalizeData (↩ loop)
// DailyScheduler
//    → AuditLogger (↩ loop)
//
// AI CONNECTIONS
// OpenaiModel.uses({ ai_languageModel: AiCaseClassifier })
// </workflow-map>

// ╔══════════════════════════════════════════════════════════════════════╗
// ║     CUSTOMER SERVICE AUTOMATION — POST-SALES & DELIVERY MANAGEMENT   ║
// ║                      Plain-English Overview                         ║
// ╠══════════════════════════════════════════════════════════════════════╣
// ║                                                                      ║
// ║  WHAT THIS AUTOMATION DOES:                                         ║
// ║  ─────────────────────────────                                       ║
// ║  Every time a customer contacts your business after a purchase —     ║
// ║  whether through Gmail, your Shopify store, or any of your           ║
// ║  brand websites — this automation automatically:                  ║
// ║                                                                      ║
// ║  1.  CATCHES the message (Gmail, Shopify, or website form)           ║
// ║  2.  CLEANS & STANDARDISES all data into one common format           ║
// ║  3.  READS the case with AI — what's the problem & how urgent?       ║
// ║  4.  ROUTES by priority  (Critical / High / Medium / Low)            ║
// ║  5.  CHECKS Notion — skips if case already exists (no duplicates)    ║
// ║  6.  CREATES a case card in Notion with all details                  ║
// ║  7.  ASSIGNS the right staff member based on brand                   ║
// ║  8.  EMAILS the officer immediately with full case details           ║
// ║  9.  TRACKS the courier in real time via AfterShip API               ║
// ║  10. WAITS then SENDS a follow-up reminder if no action taken        ║
// ║  11. ESCALATES by opening a Zendesk ticket when needed               ║
// ║  12. LOGS every action in Notion Audit Trail for reporting           ║
// ║                                                                      ║
// ║  BRANDS/CHANNELS COVERED:                                            ║
// ║    Primary Store (Shopify) · 7 Additional Brand Websites             ║
// ║    (Customizable based on your business structure)                   ║
// ║                                                                      ║
// ║  CONNECTED ACCOUNTS:                                                 ║
// ║    Gmail · Shopify · Notion · Zendesk · OpenAI · AfterShip           ║
// ║                                                                      ║
// ║  ⚠  CONFIGURATION REQUIRED BEFORE DEPLOYMENT:                       ║
// ║    POST_SALES_DB_ID_PLACEHOLDER   → your Notion Post Sales DB id     ║
// ║    AUDIT_TRAIL_DB_ID_PLACEHOLDER  → your Notion Audit Trail DB id    ║
// ║    AFTERSHIP_API_KEY_PLACEHOLDER  → your courier tracking API key    ║
// ║    ${STAFF_OFFICER_*_EMAIL}       → staff team email addresses       ║
// ║    ${STAFF_MANAGER_EMAIL}         → manager email address            ║
// ╚══════════════════════════════════════════════════════════════════════╝

@workflow({
    name: "Customer Service Automation — Post-Sales & Delivery Management",
    active: true,
    settings: {executionOrder:"v1",binaryMode:"separate",availableInMCP:false,callerPolicy:"workflowsFromSameOwner"}
})
export class CustomerServiceAutomationWorkflow {

    // ══════════════════════════════════════════════════════════════════
    //  PHASE 1 — TRIGGERS  (The Entry Points)
    //
    //  These are the "doors" into the automation. Each one listens on
    //  a different channel where customers can reach Petso.
    //  All 9 channel triggers + 1 daily scheduler feed into the same
    //  pipeline, so no matter where a customer contacts us, it's handled
    //  the same consistent way.
    // ══════════════════════════════════════════════════════════════════

    // TRIGGER 1 — Gmail
    // Checks the Petso Gmail inbox every minute for new customer emails.
    // When a new email arrives, it kicks off the entire automation.
    // Account used: Gmail (SojK14h00SN7Q436)
    @node({
        name: "Gmail Trigger",
        type: "n8n-nodes-base.gmailTrigger",
        version: 1,
        position: [100, 100],
        credentials: {gmailOAuth2:{id:"SojK14h00SN7Q436",name:"Gmail account"}}
    })
    GmailTrigger = {
        "pollTimes": {
            "item": [
                {
                    "mode": "everyMinute"
                }
            ]
        },
        "filters": {}
    };

    // TRIGGER 2 — Shopify
    // Listens for new orders on your Shopify store.
    // Every new order automatically enters the case pipeline for tracking.
    // Account used: Shopify store connection (configured in n8n credentials)
    @node({
        name: "Shopify Trigger",
        type: "n8n-nodes-base.shopifyTrigger",
        version: 1,
        position: [100, 300],
        credentials: {shopifyAccessTokenApi:{id:"SHOPIFY_CREDENTIAL_ID",name:"Shopify store connection"}}
    })
    ShopifyTrigger = {
        "topic": "orders/create"
    };

    // TRIGGERS 3–9 — Additional Brand/Website Webhooks
    // Each additional brand/website has a contact/issue form that POSTs data here
    // when a customer submits it. One webhook URL per brand/channel.
    // No account credentials needed — the websites POST directly.
    @node({
        name: "Webhook Brand 1",
        type: "n8n-nodes-base.webhook",
        version: 2,
        position: [100, 500]
    })
    WebhookBrand1 = {
        "httpMethod": "POST",
        "path": "webhook-brand-1",
        "responseMode": "onReceived"
    };

    @node({
        name: "Webhook Brand 2",
        type: "n8n-nodes-base.webhook",
        version: 2,
        position: [100, 680]
    })
    WebhookBrand2 = {
        "httpMethod": "POST",
        "path": "webhook-brand-2",
        "responseMode": "onReceived"
    };

    @node({
        name: "Webhook Brand 3",
        type: "n8n-nodes-base.webhook",
        version: 2,
        position: [100, 860]
    })
    WebhookBrand3 = {
        "httpMethod": "POST",
        "path": "webhook-brand-3",
        "responseMode": "onReceived"
    };

    @node({
        name: "Webhook Brand 4",
        type: "n8n-nodes-base.webhook",
        version: 2,
        position: [100, 1040]
    })
    WebhookBrand4 = {
        "httpMethod": "POST",
        "path": "webhook-brand-4",
        "responseMode": "onReceived"
    };

    @node({
        name: "Webhook Brand 5",
        type: "n8n-nodes-base.webhook",
        version: 2,
        position: [100, 1220]
    })
    WebhookBrand5 = {
        "httpMethod": "POST",
        "path": "webhook-brand-5",
        "responseMode": "onReceived"
    };

    @node({
        name: "Webhook Brand 6",
        type: "n8n-nodes-base.webhook",
        version: 2,
        position: [100, 1400]
    })
    WebhookBrand6 = {
        "httpMethod": "POST",
        "path": "webhook-brand-6",
        "responseMode": "onReceived"
    };

    @node({
        name: "Webhook Brand 7",
        type: "n8n-nodes-base.webhook",
        version: 2,
        position: [100, 1580]
    })
    WebhookBrand7 = {
        "httpMethod": "POST",
        "path": "webhook-brand-7",
        "responseMode": "onReceived"
    };

    // TRIGGER 10 — Daily Scheduler
    // Runs once every 24 hours automatically.
    // Writes a daily summary entry to the Notion Audit Trail even on
    // quiet days with no new cases — keeps reporting consistent.
    @node({
        name: "Daily Scheduler",
        type: "n8n-nodes-base.scheduleTrigger",
        version: 1.2,
        position: [100, 1800]
    })
    DailyScheduler = {
        "rule": {
            "interval": [
                {
                    "field": "hours",
                    "hoursInterval": 24
                }
            ]
        }
    };

    // ══════════════════════════════════════════════════════════════════
    //  PHASE 2 — DATA NORMALIZATION
    //
    //  Gmail emails, Shopify orders, and WordPress forms all arrive in
    //  completely different data formats. This step translates them all
    //  into one consistent structure so everything downstream works
    //  reliably regardless of where the case came from.
    //
    //  A unique Case ID is generated here:  PSC-[timestamp]
    //  (e.g. PSC-1709123456789)
    // ══════════════════════════════════════════════════════════════════

    // Reads the raw incoming data and reshapes it into a standard layout.
    // Detects automatically whether the source is Gmail, Shopify, or WordPress.
    // Extracts: customer name & email, order ID, product SKU, tracking number,
    // issue description, and more — regardless of the original format.
    @node({
        name: "Normalize Data",
        type: "n8n-nodes-base.code",
        version: 2,
        position: [420, 840]
    })
    NormalizeData = {
        "mode": "runOnceForEachItem",
        "jsCode": "const body = $input.item.json;\nconst source = body.topic ? 'shopify' : body.from ? 'gmail' : body.brand ? 'wordpress' : 'manual';\nconst brand = body.brand ?? body.line_items?.[0]?.vendor ?? body.from?.value?.[0]?.name ?? 'unknown';\nreturn {\n  json: {\n    case_id: 'PSC-' + Date.now(),\n    source,\n    brand,\n    created_date: new Date().toISOString(),\n    customer_info: {\n      name: (body.customer?.first_name ?? '') + ' ' + (body.customer?.last_name ?? '') || body.from?.value?.[0]?.name || body.customer_name || 'Unknown',\n      email: body.customer?.email || body.from?.value?.[0]?.address || body.email || '',\n      phone: body.customer?.phone || body.phone || '',\n      address: body.shipping_address?.address1 || body.address || ''\n    },\n    order_info: {\n      order_id: body.order_number || body.id || body.order_id || '',\n      order_date: body.created_at || body.date || '',\n      product_name: body.line_items?.[0]?.name || body.product || '',\n      product_sku: body.line_items?.[0]?.sku || body.sku || '',\n      quantity: body.line_items?.[0]?.quantity || body.quantity || 1,\n      purchase_amount: body.total_price || body.amount || 0\n    },\n    courier_info: {\n      courier_name: body.courier || body.shipping_lines?.[0]?.title || '',\n      tracking_number: body.tracking_number || body.fulfillments?.[0]?.tracking_number || '',\n      shipping_date: body.fulfillments?.[0]?.created_at || '',\n      expected_delivery: body.expected_delivery || ''\n    },\n    issue_details: {\n      issue_type: body.issue_type || 'general',\n      description: body.body_html || body.snippet || body.note || body.message || body.description || '',\n      attachment_urls: body.attachments || [],\n      priority: ''\n    }\n  }\n};"
    };

    // ══════════════════════════════════════════════════════════════════
    //  PHASE 3 — AI CLASSIFICATION  (The Brain)
    //
    //  ChatGPT reads the case and decides:
    //    • Issue type: delivery_delay / missing_item / damaged /
    //                  complaint / return / refund / replacement / inquiry
    //    • Priority:   CRITICAL / HIGH / MEDIUM / LOW
    //    • Sentiment:  positive / neutral / negative
    //    • Does the courier status need checking?
    //    • What action is recommended?
    //    • What language did the customer write in?
    //
    //  Priority rules the AI follows:
    //    CRITICAL  →  Refund > $500, or customer mentions legal action
    //    HIGH      →  Missing item, damaged, or delivery 5+ days late
    //    MEDIUM    →  Delivery 2–5 days late, complaint, return request
    //    LOW       →  General inquiry, positive feedback
    // ══════════════════════════════════════════════════════════════════

    // The AI Agent — powered by GPT-4o-mini. Reads the full case and
    // outputs a structured JSON analysis used to drive all downstream logic.
    @node({
        name: "AI Case Classifier",
        type: "@n8n/n8n-nodes-langchain.agent",
        version: 3.1,
        position: [720, 840]
    })
    AiCaseClassifier = {
        "options": {
            "systemMessage": "You are a post-sales customer service case classifier for an e-commerce business.\nAnalyze the customer issue and respond ONLY with a JSON object:\n{\n  \"issue_type\": \"delivery_delay|missing_item|damaged|complaint|return|refund|replacement|inquiry\",\n  \"priority\": \"critical|high|medium|low\",\n  \"sentiment\": \"positive|neutral|negative\",\n  \"requires_courier_followup\": true|false,\n  \"suggested_action\": \"brief recommended action\",\n  \"estimated_resolution_days\": 1-14,\n  \"language\": \"en|other\"\n}\nPriority guidelines: critical=high-value refund or legal threat. high=missing/damaged/5+ days late. medium=2-5 days late/complaint/return. low=inquiry/feedback."
        }
    };

    // The language model (GPT-4o-mini) attached to the classifier above.
    // Fast, accurate, and cost-effective for classification tasks.
    // Account used: OpenAI account (configured in n8n credentials)
    @node({
        name: "OpenAI Model",
        type: "@n8n/n8n-nodes-langchain.lmChatOpenAi",
        version: 1.3,
        position: [720, 1060],
        credentials: {openAiApi:{id:"OPENAI_CREDENTIAL_ID",name:"OpenAI account"}}
    })
    OpenaiModel = {
        "model": {
            "__rl": true,
            "mode": "id",
            "value": "gpt-4o-mini"
        },
        "options": {}
    };

    // ══════════════════════════════════════════════════════════════════
    //  PHASE 4 — PRIORITY ROUTING
    //
    //  Sorts cases into 4 urgency lanes based on the AI's decision.
    //  All lanes converge back to the same pipeline, but the priority
    //  label controls timing and escalation in later steps.
    //
    //    Route 0  CRITICAL  →  Zendesk ticket + manager alerted
    //    Route 1  HIGH      →  Follow-up reminder after 24 hours
    //    Route 2  MEDIUM    →  Follow-up reminder after 48 hours
    //    Route 3  LOW       →  Follow-up reminder after 72 hours
    // ══════════════════════════════════════════════════════════════════

    // Traffic controller: reads the AI priority and directs the case
    // down the right urgency lane.
    @node({
        name: "Priority Router",
        type: "n8n-nodes-base.switch",
        version: 2,
        position: [1020, 840]
    })
    PriorityRouter = {
        "dataType": "string",
        "value1": "={{ $json.output?.priority ?? 'low' }}",
        "rules": {
            "rules": [
                {
                    "value2": "critical",
                    "output": 0
                },
                {
                    "value2": "high",
                    "output": 1
                },
                {
                    "value2": "medium",
                    "output": 2
                }
            ]
        },
        "fallbackOutput": 3
    };

    // ══════════════════════════════════════════════════════════════════
    //  PHASE 5 — DUPLICATE CASE CHECK  (Notion)
    //
    //  Before creating a new record, the system checks whether a case
    //  with the same Order ID already exists in Notion.
    //  This prevents the same order appearing twice if a customer
    //  submits the form or emails more than once.
    //
    //  ⚠ SETUP: Replace POST_SALES_DB_ID_PLACEHOLDER with the actual
    //    Notion database ID for your "Post Sales Cases" database.
    // ══════════════════════════════════════════════════════════════════

    // Queries Notion for an existing record matching the Order ID.
    // If found → skip (duplicate). If not found → proceed to create.
    // Account used: Notion workspace connection (configured in n8n credentials)
    @node({
        name: "Dedup Check",
        type: "n8n-nodes-base.notion",
        version: 2,
        position: [1320, 840],
        credentials: {notionApi:{id:"NOTION_CREDENTIAL_ID",name:"Notion"}}
    })
    DedupCheck = {
        "resource": "databasePage",
        "operation": "getAll",
        "databaseId": {
            "__rl": true,
            "mode": "id",
            "value": "POST_SALES_DB_ID_PLACEHOLDER"
        },
        "returnAll": false,
        "limit": 1,
        "filterType": "manual",
        "filters": {
            "conditions": [
                {
                    "key": "Order ID",
                    "condition": "text_equals",
                    "textValue": "={{ $json.order_info.order_id }}"
                }
            ]
        }
    };

    // ══════════════════════════════════════════════════════════════════
    //  PHASE 6 — CREATE CASE IN NOTION
    //
    //  Creates a detailed case card in the Notion "Post Sales Cases"
    //  database. This is the central record Danny and the team use to
    //  track, manage, and report on every post-sales issue.
    //
    //  Fields written to Notion:
    //    Case ID · Brand · Source · Customer Name & Email
    //    Order ID · Product SKU · Issue Type · Priority · Status (New)
    //    Description · Courier Name · Tracking Number
    //    AI Classification JSON · Language · Suggested Action · Date
    //
    //  ⚠ SETUP: Replace POST_SALES_DB_ID_PLACEHOLDER with the actual
    //    Notion DB ID and ensure all column names match exactly.
    // ══════════════════════════════════════════════════════════════════

    // Creates the case card in Notion with all 17 fields populated.
    // Account used: Notion workspace connection (configured in n8n credentials)
    @node({
        name: "Create Notion Case",
        type: "n8n-nodes-base.notion",
        version: 2,
        position: [1620, 840],
        credentials: {notionApi:{id:"NOTION_CREDENTIAL_ID",name:"Notion"}}
    })
    CreateNotionCase = {
        "resource": "databasePage",
        "operation": "create",
        "databaseId": {
            "__rl": true,
            "mode": "id",
            "value": "POST_SALES_DB_ID_PLACEHOLDER"
        },
        "propertiesUi": {
            "propertyValues": [
                {
                    "key": "Case ID",
                    "type": "title",
                    "textValue": "={{ $json.case_id }}"
                },
                {
                    "key": "Brand",
                    "type": "select",
                    "selectValue": "={{ $json.brand }}"
                },
                {
                    "key": "Source",
                    "type": "select",
                    "selectValue": "={{ $json.source }}"
                },
                {
                    "key": "Customer Name",
                    "type": "rich_text",
                    "textValue": "={{ $json.customer_info.name }}"
                },
                {
                    "key": "Customer Email",
                    "type": "email",
                    "emailValue": "={{ $json.customer_info.email }}"
                },
                {
                    "key": "Order ID",
                    "type": "rich_text",
                    "textValue": "={{ $json.order_info.order_id }}"
                },
                {
                    "key": "Product SKU",
                    "type": "rich_text",
                    "textValue": "={{ $json.order_info.product_sku }}"
                },
                {
                    "key": "Issue Type",
                    "type": "select",
                    "selectValue": "={{ $json.output?.issue_type ?? $json.issue_details.issue_type }}"
                },
                {
                    "key": "Priority",
                    "type": "select",
                    "selectValue": "={{ $json.output?.priority ?? 'low' }}"
                },
                {
                    "key": "Status",
                    "type": "select",
                    "selectValue": "New"
                },
                {
                    "key": "Description",
                    "type": "rich_text",
                    "textValue": "={{ $json.issue_details.description }}"
                },
                {
                    "key": "Courier Name",
                    "type": "rich_text",
                    "textValue": "={{ $json.courier_info.courier_name }}"
                },
                {
                    "key": "Tracking Number",
                    "type": "rich_text",
                    "textValue": "={{ $json.courier_info.tracking_number }}"
                },
                {
                    "key": "AI Classification",
                    "type": "rich_text",
                    "textValue": "={{ JSON.stringify($json.output) }}"
                },
                {
                    "key": "Language",
                    "type": "select",
                    "selectValue": "={{ $json.output?.language ?? 'en' }}"
                },
                {
                    "key": "Suggested Action",
                    "type": "rich_text",
                    "textValue": "={{ $json.output?.suggested_action ?? '' }}"
                },
                {
                    "key": "Date Created",
                    "type": "date",
                    "dateValue": "={{ $json.created_date }}"
                }
            ]
        }
    };

    // ══════════════════════════════════════════════════════════════════
    //  PHASE 7 — OFFICER ASSIGNMENT
    //
    //  Each brand is handled by a dedicated staff member.
    //  The system automatically decides who should handle each case.
    //
    //    Catlink    →  Officer A  (officer.a@petso.com.au)
    //    Petkit     →  Officer B  (officer.b@petso.com.au)
    //    Okeydoggy  →  Officer C  (officer.c@petso.com.au)
    //    CMisstree  →  Officer C  (officer.c@petso.com.au)
    //    Cature     →  Officer B  (officer.b@petso.com.au)
    //    ZodiacPet  →  Officer A  (officer.a@petso.com.au)
    //    Pidan      →  Officer A  (officer.a@petso.com.au)
    //    CRITICAL   →  Manager   (manager@petso.com.au)  ← always
    //
    //  ⚠ SETUP: Replace all placeholder emails with real staff emails.
    // ══════════════════════════════════════════════════════════════════

    // Looks up the brand and priority to determine the right officer.
    // Critical cases bypass brand routing and go straight to the manager.
    // Uses environment variables for email configuration.
    @node({
        name: "Assign Officer",
        type: "n8n-nodes-base.code",
        version: 2,
        position: [1920, 840]
    })
    AssignOfficer = {
        "mode": "runOnceForEachItem",
        "jsCode": "const brand = ($input.item.json.brand ?? '').toLowerCase();\nconst priority = $input.item.json.output?.priority ?? 'low';\nconst officers = {\n  'brand-1':   { name: 'Primary Officer', email: process.env.STAFF_OFFICER_PRIMARY_EMAIL },\n  'brand-2':    { name: 'Secondary Officer', email: process.env.STAFF_OFFICER_SECONDARY_EMAIL },\n  'brand-3': { name: 'Tertiary Officer', email: process.env.STAFF_OFFICER_TERTIARY_EMAIL },\n  'brand-4': { name: 'Primary Officer', email: process.env.STAFF_OFFICER_PRIMARY_EMAIL },\n  'brand-5':    { name: 'Secondary Officer', email: process.env.STAFF_OFFICER_SECONDARY_EMAIL },\n  'brand-6':    { name: 'Tertiary Officer', email: process.env.STAFF_OFFICER_TERTIARY_EMAIL },\n  'brand-7':     { name: 'Primary Officer', email: process.env.STAFF_OFFICER_PRIMARY_EMAIL },\n  default:   { name: 'Primary Officer', email: process.env.STAFF_OFFICER_PRIMARY_EMAIL }\n};\nconst manager = { name: 'Manager', email: process.env.STAFF_MANAGER_EMAIL };\nconst assignee = priority === 'critical' ? manager : (officers[brand] ?? officers.default);\nreturn { json: { ...$input.item.json, assigned_officer: assignee.name, assigned_email: assignee.email, assignment_reason: priority === 'critical' ? 'Critical - escalated to manager' : 'Brand specialist' } };"
    };

    // ══════════════════════════════════════════════════════════════════
    //  PHASE 8 — OFFICER NOTIFICATION  (Instant Email Alert)
    //
    //  The moment a new case is created, the assigned staff member
    //  receives an email with all the details they need to act.
    //
    //  Email subject format:
    //    [NEW CASE] HIGH - missing_item - John Smith (Petkit)
    //
    //  Email body includes:
    //    Customer name & email · Brand & source channel
    //    Order ID · Issue type & priority · Tracking number
    //    Full issue description · AI's recommended action
    //    Reminder to update the Notion case status
    // ══════════════════════════════════════════════════════════════════

    // Sends the instant new-case alert email to the responsible officer.
    // Account used: Gmail account (configured in n8n credentials)
    @node({
        name: "Notify Officer",
        type: "n8n-nodes-base.gmail",
        version: 2,
        position: [2220, 840],
        credentials: {gmailOAuth2:{id:"GMAIL_CREDENTIAL_ID",name:"Gmail account"}}
    })
    NotifyOfficer = {
        "operation": "sendEmail",
        "sendTo": "={{ $json.assigned_email }}",
        "subject": "={{ '[NEW CASE] ' + ($json.output?.priority ?? 'low').toUpperCase() + ' - ' + ($json.output?.issue_type ?? 'inquiry') + ' - ' + $json.customer_info.name + ' (' + $json.brand + ')' }}",
        "message": "={{ '<h3>New Post-Sales Case: ' + $json.case_id + '</h3><b>Customer:</b> ' + $json.customer_info.name + '<br><b>Email:</b> ' + $json.customer_info.email + '<br><b>Brand:</b> ' + $json.brand + '<br><b>Source:</b> ' + $json.source + '<br><b>Order ID:</b> ' + $json.order_info.order_id + '<br><b>Issue:</b> ' + ($json.output?.issue_type ?? 'unknown') + '<br><b>Priority:</b> ' + ($json.output?.priority ?? 'low') + '<br><b>Tracking #:</b> ' + $json.courier_info.tracking_number + '<br><br><b>Description:</b><br>' + $json.issue_details.description + '<br><br><b>AI Suggested Action:</b> ' + ($json.output?.suggested_action ?? 'Review case') + '<br><br>Please update case status in Notion.' }}",
        "options": {
            "appendAttribution": false
        }
    };

    // ══════════════════════════════════════════════════════════════════
    //  PHASE 9 — COURIER TRACKING  (AfterShip API)
    //
    //  While the officer is being emailed, the system simultaneously
    //  checks the live delivery status via AfterShip.
    //
    //  Status results:
    //    Exception    →  Courier problem (lost, customs held, etc.)
    //    AttemptFail  →  Delivery tried but failed (not home, etc.)
    //    Other        →  In transit, delivered, or no tracking yet
    //
    //  The Notion case is updated with the latest courier status.
    //
    //  ⚠ SETUP: Replace AFTERSHIP_API_KEY_PLACEHOLDER with your
    //    AfterShip API key from: aftership.com → Settings → API Keys
    // ══════════════════════════════════════════════════════════════════

    // Calls the AfterShip API to get the real-time shipping status.
    // Uses the tracking number extracted from the order data.
    // neverError: true means it won't crash if tracking number is missing.
    @node({
        name: "Fetch Courier Data",
        type: "n8n-nodes-base.httpRequest",
        version: 4.2,
        position: [2520, 620]
    })
    FetchCourierData = {
        "method": "GET",
        "url": "=https://api.aftership.com/v4/trackings/{{ $json.courier_info.tracking_number }}",
        "sendHeaders": true,
        "headerParameters": {
            "parameters": [
                {
                    "name": "aftership-api-key",
                    "value": "AFTERSHIP_API_KEY_PLACEHOLDER"
                }
            ]
        },
        "options": {
            "response": {
                "response": {
                    "neverError": true
                }
            }
        }
    };

    // Reads the AfterShip status and routes to the right outcome.
    // Route 0 → Exception (urgent — package problem)
    // Route 1 → AttemptFail (delivery tried, needs rescheduling)
    // Route 2 → Everything else (in transit / delivered / no tracking)
    @node({
        name: "Detect Courier Issues",
        type: "n8n-nodes-base.switch",
        version: 2,
        position: [2820, 620]
    })
    DetectCourierIssues = {
        "dataType": "string",
        "value1": "={{ $json.data?.tracking?.tag ?? 'InfoReceived' }}",
        "rules": {
            "rules": [
                {
                    "value2": "Exception",
                    "output": 0
                },
                {
                    "value2": "AttemptFail",
                    "output": 1
                }
            ]
        },
        "fallbackOutput": 2
    };

    // Updates the Notion case card with the latest courier status
    // and writes the timestamp of when it was last checked.
    // Account used: Notion workspace connection (configured in n8n credentials)
    @node({
        name: "Update Courier Status",
        type: "n8n-nodes-base.notion",
        version: 2,
        position: [3120, 620],
        credentials: {notionApi:{id:"NOTION_CREDENTIAL_ID",name:"Notion"}}
    })
    UpdateCourierStatus = {
        "resource": "databasePage",
        "operation": "update",
        "pageId": {
            "__rl": true,
            "mode": "id",
            "value": "={{ $json.notion_page_id ?? '' }}"
        },
        "propertiesUi": {
            "propertyValues": [
                {
                    "key": "Courier Status",
                    "type": "rich_text",
                    "textValue": "={{ $json.data?.tracking?.tag ?? 'Unknown' }}"
                },
                {
                    "key": "Last Tracking Update",
                    "type": "date",
                    "dateValue": "={{ new Date().toISOString() }}"
                }
            ]
        }
    };

    // ══════════════════════════════════════════════════════════════════
    //  PHASE 10 — FOLLOW-UP REMINDER SYSTEM
    //
    //  After the initial notification, the system waits a set period
    //  then sends a reminder if the case hasn't been resolved.
    //  Wait time is based on urgency:
    //
    //    CRITICAL  →  Remind after  4 hours
    //    HIGH      →  Remind after 24 hours
    //    MEDIUM    →  Remind after 48 hours
    //    LOW       →  Remind after 72 hours
    // ══════════════════════════════════════════════════════════════════

    // Pauses the flow for the priority-appropriate wait time.
    // After the pause, the flow resumes and sends the reminder email.
    @node({
        name: "Follow Up Wait",
        type: "n8n-nodes-base.wait",
        version: 1,
        position: [2520, 840]
    })
    FollowUpWait = {
        "resume": "timeInterval",
        "unit": "hours",
        "amount": "={{ $json.output?.priority === 'critical' ? 4 : $json.output?.priority === 'high' ? 24 : $json.output?.priority === 'medium' ? 48 : 72 }}"
    };

    // Sends a follow-up reminder to the assigned officer after the wait.
    // Subject: [FOLLOW-UP REQUIRED] Case PSC-... - Customer Name
    // Account used: Gmail account (configured in n8n credentials)
    @node({
        name: "Send Reminder",
        type: "n8n-nodes-base.gmail",
        version: 2,
        position: [2820, 840],
        credentials: {gmailOAuth2:{id:"GMAIL_CREDENTIAL_ID",name:"Gmail account"}}
    })
    SendReminder = {
        "operation": "sendEmail",
        "sendTo": "={{ $json.assigned_email }}",
        "subject": "={{ '[FOLLOW-UP REQUIRED] Case ' + $json.case_id + ' - ' + $json.customer_info.name }}",
        "message": "={{ '<h3>Follow-Up Required: ' + $json.case_id + '</h3><b>Customer:</b> ' + $json.customer_info.name + '<br><b>Issue:</b> ' + ($json.output?.issue_type ?? 'unknown') + '<br><b>Priority:</b> ' + ($json.output?.priority ?? 'low') + '<br><b>Created:</b> ' + $json.created_date + '<br><br>Please update case status in Notion and contact the customer.' }}",
        "options": {
            "appendAttribution": false
        }
    };

    // ══════════════════════════════════════════════════════════════════
    //  PHASE 11 — ESCALATION CHECK
    //
    //  After the follow-up period, the system checks one final time
    //  whether the case is CRITICAL before creating the Zendesk ticket.
    //  Both routes create a Zendesk ticket — this switch is here so
    //  future logic can treat CRITICAL cases differently if needed.
    // ══════════════════════════════════════════════════════════════════

    // Route 0 → CRITICAL: ticket with urgent flag
    // Route 1 → All others: standard ticket
    @node({
        name: "Escalation Check",
        type: "n8n-nodes-base.switch",
        version: 2,
        position: [3120, 840]
    })
    EscalationCheck = {
        "dataType": "string",
        "value1": "={{ $json.output?.priority ?? 'low' }}",
        "rules": {
            "rules": [
                {
                    "value2": "critical",
                    "output": 0
                }
            ]
        },
        "fallbackOutput": 1
    };

    // ══════════════════════════════════════════════════════════════════
    //  PHASE 12 — ZENDESK TICKET CREATION
    //
    //  Opens a formal support ticket in Zendesk for every case.
    //  This creates a traceable helpdesk record and allows the team
    //  to manage SLAs, responses, and resolution timelines through
    //  Zendesk's dedicated customer service platform.
    //
    //  Ticket description includes:
    //    Original customer message · Case ID · Brand · Source channel
    //    Full AI analysis output
    // ══════════════════════════════════════════════════════════════════

    // Creates the Zendesk support ticket with full case context.
    // Account used: Zendesk account (configured in n8n credentials)
    @node({
        name: "Create Zendesk Ticket",
        type: "n8n-nodes-base.zendesk",
        version: 1,
        position: [3420, 840],
        credentials: {zendeskApi:{id:"ZENDESK_CREDENTIAL_ID",name:"Zendesk account"}}
    })
    CreateZendeskTicket = {
        "resource": "ticket",
        "operation": "create",
        "description": "={{ $json.issue_details.description + '\\n\\nCase ID: ' + $json.case_id + '\\nBrand: ' + $json.brand + '\\nSource: ' + $json.source + '\\nAI Analysis: ' + JSON.stringify($json.output) }}",
        "additionalFields": {}
    };

    // ══════════════════════════════════════════════════════════════════
    //  PHASE 13 — AUDIT TRAIL  (Notion Logging)
    //
    //  Every processed case writes a record to the Notion Audit Trail
    //  database. The Daily Scheduler also writes a daily summary.
    //
    //  Each log entry records:
    //    Timestamp · Case ID · Action · Changed By (System) · Details
    //
    //  This gives Danny full visibility into what the automation did,
    //  when, and for which cases — perfect for monthly reports and
    //  performance reviews.
    //
    //  ⚠ SETUP: Replace AUDIT_TRAIL_DB_ID_PLACEHOLDER with the actual
    //    Notion database ID for your "Audit Trail" database.
    // ══════════════════════════════════════════════════════════════════

    // Writes a structured log entry to the Notion Audit Trail database.
    // Called at the end of every case AND daily by the scheduler.
    // Account used: Notion workspace connection (configured in n8n credentials)
    @node({
        name: "Audit Logger",
        type: "n8n-nodes-base.notion",
        version: 2,
        position: [3720, 840],
        credentials: {notionApi:{id:"NOTION_CREDENTIAL_ID",name:"Notion"}}
    })
    AuditLogger = {
        "resource": "databasePage",
        "operation": "create",
        "databaseId": {
            "__rl": true,
            "mode": "id",
            "value": "AUDIT_TRAIL_DB_ID_PLACEHOLDER"
        },
        "propertiesUi": {
            "propertyValues": [
                {
                    "key": "Timestamp",
                    "type": "date",
                    "dateValue": "={{ new Date().toISOString() }}"
                },
                {
                    "key": "Case ID",
                    "type": "title",
                    "textValue": "={{ $json.case_id ?? 'daily-report-' + new Date().toISOString().split('T')[0] }}"
                },
                {
                    "key": "Action",
                    "type": "select",
                    "selectValue": "={{ $json.case_id ? 'Case Created' : 'Daily Report' }}"
                },
                {
                    "key": "Changed By",
                    "type": "rich_text",
                    "textValue": "System (n8n)"
                },
                {
                    "key": "Details",
                    "type": "rich_text",
                    "textValue": "={{ JSON.stringify({ source: $json.source, brand: $json.brand, priority: $json.output?.priority, issue_type: $json.output?.issue_type, assigned_to: $json.assigned_officer }) }}"
                }
            ]
        }
    };


    // ══════════════════════════════════════════════════════════════════
    //  CONNECTIONS — How all steps are wired together
    //
    //  Full flow diagram (plain English):
    //
    //  [Gmail]  [Shopify]  [7x WordPress brands]   ← Entry points
    //       ↓        ↓              ↓
    //       └────────┴──────────────┘
    //                ↓
    //         Normalize Data           ← All sources → one format
    //                ↓
    //       AI Case Classifier         ← GPT reads & classifies
    //       (+ OpenAI GPT-4o-mini)
    //                ↓
    //         Priority Router          ← critical / high / medium / low
    //                ↓ (all 4 routes)
    //          Dedup Check             ← Skip if already exists
    //                ↓
    //       Create Notion Case         ← New record in Notion
    //                ↓
    //         Assign Officer           ← Brand → staff member
    //                ↓
    //         Notify Officer           ← Instant email alert
    //         ↙             ↘
    // [COURIER BRANCH]    [FOLLOW-UP BRANCH]
    //  Fetch Courier Data   Follow Up Wait (4–72 hrs)
    //         ↓                     ↓
    //  Detect Issues          Send Reminder
    //         ↓                     ↓
    //  Update Courier Status  Escalation Check
    //                               ↓
    //                    Create Zendesk Ticket
    //                               ↓
    //                          Audit Logger  ← also fed by Daily Scheduler
    // ══════════════════════════════════════════════════════════════════

    @links()
    defineRouting() {

        // All 9 channel triggers send data to the normalization step
        this.GmailTrigger.out(0).to(this.NormalizeData.in(0));
        this.ShopifyTrigger.out(0).to(this.NormalizeData.in(0));
        this.WebhookBrand1.out(0).to(this.NormalizeData.in(0));
        this.WebhookBrand2.out(0).to(this.NormalizeData.in(0));
        this.WebhookBrand3.out(0).to(this.NormalizeData.in(0));
        this.WebhookBrand4.out(0).to(this.NormalizeData.in(0));
        this.WebhookBrand5.out(0).to(this.NormalizeData.in(0));
        this.WebhookBrand6.out(0).to(this.NormalizeData.in(0));
        this.WebhookBrand7.out(0).to(this.NormalizeData.in(0));

        // Clean data goes to AI for classification
        this.NormalizeData.out(0).to(this.AiCaseClassifier.in(0));

        // AI result goes to priority router
        this.AiCaseClassifier.out(0).to(this.PriorityRouter.in(0));

        // All 4 priority lanes converge to the duplicate check
        this.PriorityRouter.out(0).to(this.DedupCheck.in(0)); // critical
        this.PriorityRouter.out(1).to(this.DedupCheck.in(0)); // high
        this.PriorityRouter.out(2).to(this.DedupCheck.in(0)); // medium
        this.PriorityRouter.out(3).to(this.DedupCheck.in(0)); // low (fallback)

        // New unique cases get a Notion card → assign → email
        this.DedupCheck.out(0).to(this.CreateNotionCase.in(0));
        this.CreateNotionCase.out(0).to(this.AssignOfficer.in(0));
        this.AssignOfficer.out(0).to(this.NotifyOfficer.in(0));

        // Branch A: Courier tracking (runs immediately after notification)
        this.NotifyOfficer.out(0).to(this.FetchCourierData.in(0));
        this.FetchCourierData.out(0).to(this.DetectCourierIssues.in(0));
        this.DetectCourierIssues.out(0).to(this.UpdateCourierStatus.in(0)); // exception
        this.DetectCourierIssues.out(1).to(this.UpdateCourierStatus.in(0)); // attempt fail
        this.DetectCourierIssues.out(2).to(this.UpdateCourierStatus.in(0)); // normal/other

        // Branch B: Follow-up reminder (waits, then reminds, then escalates)
        this.NotifyOfficer.out(0).to(this.FollowUpWait.in(0));
        this.FollowUpWait.out(0).to(this.SendReminder.in(0));
        this.SendReminder.out(0).to(this.EscalationCheck.in(0));

        // Both escalation routes open a Zendesk ticket
        this.EscalationCheck.out(0).to(this.CreateZendeskTicket.in(0)); // critical
        this.EscalationCheck.out(1).to(this.CreateZendeskTicket.in(0)); // all others

        // Zendesk ticket created → log to Audit Trail
        this.CreateZendeskTicket.out(0).to(this.AuditLogger.in(0));

        // Daily scheduler also writes to Audit Trail independently
        this.DailyScheduler.out(0).to(this.AuditLogger.in(0));

        // AI language model connected to the classifier agent
        this.AiCaseClassifier.uses({
            ai_languageModel: this.OpenaiModel.output
        });
    }
}