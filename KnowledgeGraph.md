# KNOWLEDGE GRAPH & DATA ENTITY RELATIONSHIPS

```mermaid
erDiagram
    USERS ||--o{ LEADS : "manages"
    USERS {
        string id PK
        string name
        string email UK
        string phone
        string city
        string password_hash
        string role "SUPER_ADMIN | AGENT"
        string status "PENDING | APPROVED | REJECTED"
        datetime created_at
    }

    INSURANCE_PLANS {
        string id PK
        string source "EXCEL | MANUAL"
        string company_name
        float claim_settlement_ratio
        string plan_name
        string category "CAR | BIKE | TERM | HEALTH | SAVINGS | MUTUAL_FUND"
        float base_premium
        int tenure_years
        float expected_return_amount
        float interest_rate_percent
        float base_commission_percent
        float bonus_incentive_percent
        float agent_fixed_bonus
        string benefits_en
        string benefits_hi
        boolean is_active
        datetime updated_at
    }

    API_CONNECTORS {
        string id PK
        string company_name
        float claim_settlement_ratio
        string category
        string api_endpoint
        string api_key
        string api_secret
        string premium_json_path
        string return_json_path
        string plan_name_json_path
        float base_commission_percent
        float bonus_incentive_percent
        boolean is_active
        datetime last_synced_at
    }

    LEADS {
        string id PK
        string agent_id FK "nullable for public leads"
        string customer_name
        string customer_phone
        string category
        string selected_plan_name
        float premium_amount
        float estimated_commission
        datetime policy_start_date
        datetime renewal_due_date
        string status "NEW | CONTACTED | CLOSED"
        datetime created_at
    }
```

### Knowledge Flow & Access Boundaries
1. **Public Lead Ingestion Flow**:
   - `Visitor` $\rightarrow$ `Public Calculator (/ )` $\rightarrow$ `POST /api/leads` $\rightarrow$ Lead record created with `agent_id: NULL` and `status: 'NEW'`.
2. **Agent Verification & Pipeline Flow**:
   - `Agent Registration` $\rightarrow$ `POST /api/auth/signup` $\rightarrow$ `status: 'PENDING'`.
   - `Super Admin` $\rightarrow$ `/admin` (Tab 1) $\rightarrow$ `PATCH /api/admin/agents` $\rightarrow$ `status: 'APPROVED'`.
   - `Approved Agent` $\rightarrow$ Access `/dashboard` $\rightarrow$ Run `/api/plans/compare` $\rightarrow$ Close policy $\rightarrow$ `POST /api/leads` (status: `'CLOSED'`, `renewal_due_date = policy_start_date + 365 days`).
3. **Hybrid Aggregator Integration**:
   - `Compare Request` $\rightarrow$ `Filter Parameters (Category, Premium, Tenure)`
   - Branch 1: D1 Query `SELECT * FROM insurance_plans WHERE category = ? AND is_active = 1`
   - Branch 2: API Query `SELECT * FROM api_connectors WHERE category = ? AND is_active = 1` $\rightarrow$ HTTP POST / Mock Fallback
   - Merged in Memory $\rightarrow$ Total Commission & Rupee Payout Calculated $\rightarrow$ Sorted by `commission_desc | return_desc | premium_asc`.
