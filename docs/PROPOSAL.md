# Gantry Fleet OS — Platform Proposal

A multi-tenant platform for construction fleets that own, rent in and rent out equipment.
This document is the written half of the concept: what would be built, how, in what order and at what effort.
The clickable prototype (`index.html`) and presentation board (`board.html`, `board/gantry-fleet-os-board.png`) are the visual half.

All figures are design targets and planning estimates, not measured results. All names and data in the prototype are simulated.

## Contents

1. [Product scope](#1-product-scope)
2. [Architecture and stack](#2-architecture-and-stack)
3. [Data model](#3-data-model)
4. [Device integration](#4-device-integration)
5. [Billing calculations](#5-billing-calculations)
6. [Alerts and alternative plans](#6-alerts-and-alternative-plans)
7. [Security: RBAC, audit, 2FA, API](#7-security-rbac-audit-2fa-api)
8. [Scaling and reliability](#8-scaling-and-reliability)
9. [Roadmap and effort](#9-roadmap-and-effort)
10. [Technical risks](#10-technical-risks)

---

## 1. Product scope

| Area | What the platform does |
|---|---|
| Tenancy | Each company is a workspace. A hire company, a contractor and a client can see the same machine through their own workspace with their own permissions. |
| Fleet register | Cars, pickups, trucks, excavators, dozers, cranes, loaders, generators, light towers, trailers, attachments and tools. Owned, rented-in and rented-out. |
| Live map | 5 s positions, clustering, geofences, route playback, arrivals and departures, route deviation, ETA, offline site packs. |
| Telemetry | Engine hours, working and idle time, ignition, fuel, RPM, coolant, voltage, load, fault codes, operator identity. |
| Jobsites | Projects, cost codes, assignments, transfers, utilisation, idle cost, rental waste. |
| Dispatch | Deliveries with ETA, deviation, quantities, acceptance or rejection, proof of delivery, customer link. |
| Billing | Subscription per asset, rental billing with minimums, overtime, standby, caps, supplier invoice reconciliation, internal chargebacks. |
| Alerts | Health, safety, security, operational, commercial, delivery and device alerts with escalation and ranked alternative plans. |
| Roles | Fleet manager, dispatcher, site manager, mechanic, finance, operator (mobile), customer (read-only portal). |

## 2. Architecture and stack

```mermaid
flowchart LR
  subgraph Field
    T[Trackers and CAN gateways]
    M[Operator mobile app]
  end
  subgraph Ingest
    G[Device gateway<br/>TCP/UDP/MQTT/HTTPS]
    N[Normaliser<br/>decode, validate, dedupe]
    B[(Event bus<br/>NATS JetStream)]
  end
  subgraph Process
    S[Stream workers<br/>state, geofence, hours]
    R[Rules engine<br/>alerts, escalation]
    L[Ledger writer<br/>append-only]
  end
  subgraph Store
    P[(PostgreSQL + PostGIS<br/>row-level security)]
    TS[(TimescaleDB<br/>hypertables)]
    C[(Redis<br/>last-known state)]
    O[(Object storage<br/>raw frames, PoD photos)]
  end
  subgraph Serve
    A[REST API + webhooks]
    W[WebSocket / SSE fan-out]
    UI[Web app]
  end
  T --> G --> N --> B
  M --> A
  B --> S --> C
  B --> R
  S --> TS
  S --> L --> P
  N --> O
  R --> P
  A --> P
  A --> TS
  C --> W --> UI
  A --> UI
```

| Layer | Choice | Why |
|---|---|---|
| Device gateway | Go services; Traccar for long-tail tracker protocols | Thousands of long-lived sockets per node; Traccar already decodes 200+ tracker protocols. |
| Event bus | NATS JetStream | Per-device ordered subjects, replay, small operational footprint. Kafka is the swap-in above roughly 50k msgs/s. |
| Stream workers | Go | Per-asset state machines (working / idle / off), geofence checks, hour accumulation. |
| Core database | PostgreSQL 16 with row-level security | One schema, `tenant_id` on every row, policies enforced by the database rather than by application code. |
| Geo | PostGIS | Geofence containment, corridor deviation, nearest-available-machine queries. |
| Time series | TimescaleDB hypertables, continuous aggregates | 1 min, 1 h and 1 day roll-ups; raw data compressed after 7 days. |
| Hot state | Redis | Last-known position and status per asset for the map and for alert deduplication. |
| API | FastAPI (Python) for domain and billing; Go for ingest and live fan-out | Billing rules change often and benefit from readable code; ingest needs throughput. |
| Web | React, TypeScript, MapLibre GL, TanStack Query | Vector maps without per-load fees; one design-token source shared with mobile. |
| Mobile | React Native, SQLite, background sync | Offline-first pre-start checks, defects and proof of delivery. |
| Infra | AWS, containers on ECS or EKS, Terraform, GitHub Actions | Standard, auditable, portable to another cloud. |
| Observability | OpenTelemetry, Prometheus, Grafana, Sentry | Ingest lag and per-tenant error budgets are first-class dashboards. |

## 3. Data model

```mermaid
erDiagram
  TENANT ||--o{ MEMBERSHIP : has
  USER ||--o{ MEMBERSHIP : holds
  ROLE ||--o{ MEMBERSHIP : grants
  TENANT ||--o{ SITE : operates
  TENANT ||--o{ ASSET : registers
  ASSET ||--o{ ASSET_SHARE : "visible to"
  TENANT ||--o{ ASSET_SHARE : receives
  ASSET ||--o| DEVICE : carries
  DEVICE ||--o{ READING : emits
  ASSET ||--o{ ASSET_STATE_INTERVAL : derives
  SITE ||--o{ GEOFENCE : bounds
  SITE ||--o{ ASSIGNMENT : hosts
  ASSET ||--o{ ASSIGNMENT : "assigned by"
  OPERATOR ||--o{ ASSIGNMENT : works
  OPERATOR ||--o{ CERTIFICATION : holds
  ASSET ||--o{ WORK_ORDER : needs
  ASSET ||--o{ RENTAL_CONTRACT : "hired under"
  RENTAL_CONTRACT ||--o{ LEDGER_ENTRY : accrues
  RENTAL_CONTRACT ||--o{ SUPPLIER_INVOICE : billed
  SUPPLIER_INVOICE ||--o{ INVOICE_LINE : contains
  INVOICE_LINE }o--|| LEDGER_ENTRY : "matched to"
  ASSET ||--o{ ALERT : raises
  ALERT_RULE ||--o{ ALERT : triggers
  ALERT ||--o{ ALERT_EVENT : logs
  ALERT ||--o{ PLAN_OPTION : proposes
  SITE ||--o{ DELIVERY : receives
  DELIVERY ||--o{ DELIVERY_EVENT : logs
  TENANT ||--o{ AUDIT_LOG : records
```

Every table below carries `tenant_id uuid not null` and a row-level security policy unless marked global.

### Tenancy and access

| Table | Key columns | Notes |
|---|---|---|
| `tenant` | `id`, `name`, `plan`, `region`, `billing_currency`, `status` | Global. One row per workspace. |
| `user` | `id`, `email`, `name`, `password_hash`, `totp_secret_enc`, `webauthn_credentials`, `locale` | Global. One identity, many workspaces. |
| `role` | `id`, `tenant_id`, `name`, `permissions jsonb` | System roles plus tenant-defined roles. |
| `membership` | `user_id`, `tenant_id`, `role_id`, `site_scope uuid[]`, `status` | Site scope limits a site manager to their sites. |
| `asset_share` | `asset_id`, `owner_tenant_id`, `grantee_tenant_id`, `scope`, `valid_from`, `valid_to` | How a hire company and a contractor both see one machine. |
| `api_key` | `id`, `tenant_id`, `name`, `hash`, `scopes text[]`, `last_used_at`, `expires_at` | Only the hash is stored. |
| `audit_log` | `id`, `tenant_id`, `actor_id`, `action`, `entity`, `entity_id`, `before jsonb`, `after jsonb`, `ip`, `at`, `prev_hash`, `hash` | Append-only, hash-chained. |

### Fleet and sites

| Table | Key columns | Notes |
|---|---|---|
| `asset` | `id`, `code`, `class`, `make`, `model`, `year`, `serial`, `ownership` (owned, rented_in, rented_out), `status`, `hour_meter`, `internal_rate`, `spec jsonb` | `code` is the human ID, for example EX-204. |
| `attachment` | `id`, `asset_id`, `kind`, `serial` | Buckets, breakers, forks. |
| `site` | `id`, `name`, `project_code`, `geom geography(Polygon)`, `timezone`, `working_hours jsonb` | |
| `geofence` | `id`, `site_id`, `kind` (site, zone, corridor, exclusion), `geom`, `schedule jsonb` | |
| `operator` | `id`, `user_id`, `name`, `rfid_tag`, `employer` | |
| `certification` | `id`, `operator_id`, `kind`, `issued_on`, `expires_on`, `document_url` | Drives "expiring" and "expired" badges. |
| `assignment` | `id`, `asset_id`, `site_id`, `operator_id`, `cost_code`, `starts_at`, `ends_at` | No overlapping rows per asset (exclusion constraint). |
| `work_order` | `id`, `asset_id`, `kind` (preventive, defect, inspection), `due_hours`, `due_date`, `status`, `parts jsonb`, `downtime_h` | |
| `inspection` | `id`, `asset_id`, `operator_id`, `template_id`, `answers jsonb`, `defects int`, `signed_at` | From the mobile pre-start check. |

### Telemetry

| Table | Key columns | Notes |
|---|---|---|
| `device` | `id`, `asset_id`, `protocol`, `imei`, `firmware`, `last_seen_at`, `battery_pct` | |
| `reading` | `device_id`, `ts`, `received_at`, `seq`, `geom`, `speed`, `ignition`, `rpm`, `coolant_c`, `voltage`, `fuel_pct`, `load_pct`, `engine_hours`, `quality` | Hypertable on `ts`. `received_at` minus `ts` exposes late data. Never updated. |
| `fault` | `device_id`, `ts`, `spn`, `fmi`, `occurrence`, `active` | J1939 DM1. |
| `asset_state_interval` | `asset_id`, `state` (working, idle, off, transit), `starts_at`, `ends_at`, `site_id`, `operator_id`, `rule_version` | Derived. Re-derivable from `reading` at any time. |
| `geofence_event` | `asset_id`, `geofence_id`, `kind` (enter, exit), `ts` | |
| `trip` | `id`, `asset_id`, `from_site`, `to_site`, `planned_route geom`, `actual geom`, `eta`, `deviation_m` | |

### Commercial

| Table | Key columns | Notes |
|---|---|---|
| `rental_contract` | `id`, `asset_id`, `supplier_tenant_id`, `customer_tenant_id`, `rate_basis` (hour, day, week, month), `rate`, `min_hours_day`, `ot_threshold_h`, `ot_multiplier`, `standby_rate`, `cap_hours`, `starts_on`, `ends_on` | Both sides read the same row through `asset_share`. |
| `ledger_entry` | `id`, `contract_id`, `asset_id`, `day`, `engine_h`, `productive_h`, `idle_h`, `billable_h`, `amount`, `kind` (usage, standby, adjustment), `supersedes_id`, `source_from_ts`, `source_to_ts`, `rule_version`, `hash` | Append-only. Corrections are new rows. |
| `supplier_invoice` | `id`, `contract_id`, `number`, `period`, `total`, `status` | |
| `invoice_line` | `id`, `invoice_id`, `day`, `hours`, `amount`, `ledger_entry_id`, `match` (matched, overbilled, underbilled, missing) | |
| `chargeback` | `id`, `asset_id`, `site_id`, `cost_code`, `period`, `hours`, `amount` | Internal recharge of owned machines to projects. |
| `subscription` | `tenant_id`, `plan`, `asset_price`, `included_assets`, `period_start` | Platform billing. |
| `usage_record` | `tenant_id`, `day`, `active_assets`, `messages`, `sms_sent` | Feeds the platform invoice. |

### Alerts and dispatch

| Table | Key columns | Notes |
|---|---|---|
| `alert_rule` | `id`, `category`, `condition jsonb`, `severity`, `cooldown_s`, `dedupe_key`, `escalation jsonb`, `quiet_hours jsonb` | |
| `alert` | `id`, `rule_id`, `asset_id`, `severity`, `opened_at`, `state`, `assignee_id`, `exposure_amount`, `snoozed_until` | |
| `alert_event` | `alert_id`, `at`, `actor_id`, `kind` (ack, comment, assign, snooze, escalate, resolve) | |
| `notification` | `alert_id`, `channel`, `recipient`, `attempt`, `status`, `provider_receipt` | Retries and fallback channel are visible. |
| `plan_option` | `alert_id`, `kind`, `asset_id`, `vendor`, `eta_min`, `cost`, `score`, `score_parts jsonb`, `chosen_by`, `chosen_at` | The decision and why are kept. |
| `delivery` | `id`, `site_id`, `trip_id`, `material`, `qty_planned`, `qty_delivered`, `status`, `customer_token` | |
| `delivery_event` | `delivery_id`, `kind` (dispatched, arrived, accepted, rejected, pod), `at`, `photo_url`, `signature_url` | |

## 4. Device integration

### Supported inputs

| Source | Transport | Data |
|---|---|---|
| Hard-wired telematics gateway (CAN) | TCP or MQTT over LTE-M / 4G | J1939 PGNs: engine speed (61444), coolant (65262), fuel level (65276), fuel rate (65266), engine hours (65253), distance (65217), DM1 faults (65226). |
| Light vehicles | OBD-II dongle, TCP | Standard PIDs, VIN, DTCs. |
| Battery asset tags | LTE-M / NB-IoT, UDP or HTTPS | Position, motion, battery. 1 to 4 reports a day when still. |
| Small tools | BLE beacons heard by gateways and phones | Presence at a site or in a vehicle. |
| OEM portals | ISO 15143-3 (AEMP 2.0) pull | Cat, Komatsu, Volvo, Deere, Hitachi mixed fleets with no extra hardware. |
| Operator identity | RFID or BLE tag at ignition, or mobile check-in | Who is running the machine. |

### Pipeline

1. **Connect.** Device authenticates with IMEI plus a per-device key; TLS where the tracker supports it, private APN otherwise.
2. **Decode.** A protocol adapter turns the frame into a common `Reading` message. The raw frame goes to object storage for 90 days.
3. **Validate.** Range checks, GPS quality (HDOP, satellites), impossible-jump filter. Bad values are kept and flagged, never dropped.
4. **Dedupe and order.** Key is `(device_id, ts, seq)`. Buffered readings arriving after an outage are merged in event-time order.
5. **Derive.** A per-asset state machine produces working, idle, off and transit intervals:
   - `off`: ignition off.
   - `idle`: ignition on, engine load below 20 % and speed below 2 km/h for more than 3 minutes.
   - `working`: ignition on and not idle.
   - Thresholds are per machine class and versioned (`rule_version`).
6. **Publish.** Last-known state goes to Redis and out over WebSocket; intervals and roll-ups go to TimescaleDB.

### Offline and late data

- Trackers buffer at least 5,000 points and replay on reconnect.
- "Offline" is declared when no message arrives within 3 times the expected reporting interval. The hours ledger for that asset is marked `paused`, not zero.
- When late data arrives, the ledger receives an **adjustment entry**; the original entry is never edited.
- The mobile app stores site map packs, checklists and proof-of-delivery photos locally and syncs when it has signal.

### Commands (phase 3)

Immobilise, change reporting interval and request position, each with two-person approval for immobilise and a full audit entry.

## 5. Billing calculations

### 5.1 Hours

For an asset on day *d*, from `asset_state_interval`:

```
engine_h(d)     = Σ duration(intervals where ignition is on)
idle_h(d)       = Σ duration(intervals where state = idle)
productive_h(d) = engine_h(d) − idle_h(d)
```

Hours are rounded to 0.1 h at the day level, after summing.

### 5.2 Rental charge (hourly contract)

Contract terms: rate `R`, daily minimum `M`, overtime threshold `T`, overtime multiplier `k`, standby rate `S`, period cap `C`.

```
billable_h(d) = max(engine_h(d), M)                       on a working day
charge(d)     = R × billable_h(d) + R × (k − 1) × max(0, engine_h(d) − T)
standby(d)    = S × M                                      when the site is closed and the machine is held
overage       = R_over × max(0, Σ engine_h − C)            across the hire period
```

Worked example from the prototype ledger (EX-204, `R` = $140/h, `M` = 8 h, `T` = 8 h, `k` = 1.5, `S` = `R`):

| Day | Engine h | Billable h | Calculation | Ledger $ | Supplier billed h | Result |
|---|---|---|---|---|---|---|
| Mon | 8.6 | 8.6 | 140 × 8.6 + 140 × 0.5 × 0.6 | 1,246 | 8.6 | Matched |
| Tue | 9.7 | 9.7 | 140 × 9.7 + 140 × 0.5 × 1.7 | 1,477 | 9.7 | Matched |
| Wed | 0.0 | 8.0 | standby 140 × 8.0 | 1,120 | 8.0 | Standby |
| Thu | 7.5 | 8.0 | 140 × 8.0 (minimum applies) | 1,120 | 10.0 | Overbilled 2.0 h |
| Fri | 8.1 | 8.1 | 140 × 8.1 + 140 × 0.5 × 0.1 | 1,141 | 8.1 | Matched |
| **Total** | | **42.4** | | **6,104** | **44.4** | **Dispute $280** |

### 5.3 Supplier invoice reconciliation

```
variance_h(d) = supplier_h(d) − billable_h(d)
match(d)      = matched      if |variance_h(d)| ≤ tolerance (default 0.2 h)
                overbilled   if variance_h(d) >  tolerance
                underbilled  if variance_h(d) < −tolerance
dispute       = Σ over overbilled days of [ supplier_amount(d) − charge(d) ]
```

Each line links to the raw readings behind it, with timestamps and quality flags, so a dispute goes out with evidence.

### 5.4 Idle cost and rental waste

```
idle_cost(asset, d)  = idle_h(d) × hourly_cost
hourly_cost          = R                                   for rented-in machines
                     = internal_rate                       for owned machines
internal_rate        = (depreciation + finance + insurance + planned maintenance) / planned annual hours
                       + fuel_rate_L_per_h × fuel_price

utilisation          = productive_h / available_h          (available_h = site working hours in the period)
rental_waste         = Σ rented-in days with engine_h < 1 h × daily minimum charge
```

### 5.5 Internal chargeback

```
chargeback(site, cost_code, period) = Σ over assigned owned assets of billable_h × internal_rate
```

Hours follow the `assignment` row in force at the time, so a machine moved at 11:00 splits its day between two cost codes.

### 5.6 Crew exposure (used by alerts and plans)

```
exposure_per_h = crew_size × loaded_labour_rate + dependent machine standby + penalty_per_h (if the task is on the critical path)
```

### 5.7 Platform subscription

```
invoice(month) = base_fee(plan)
               + asset_price(plan) × max(0, peak_active_assets − included_assets)
               + usage (SMS and voice alerts, OEM API calls above the plan allowance)
active asset   = an asset that reported at least once in the month
```

Rented-out assets are billed to the owner; the customer sees them through `asset_share` at no asset charge.

### 5.8 Ledger integrity

- `ledger_entry` is insert-only (no `UPDATE` or `DELETE` grant; enforced by trigger).
- `hash = SHA-256(prev_hash ‖ canonical_row)`; the daily chain head is written to object storage with object lock.
- A correction is a new row with `kind = adjustment` and `supersedes_id`; reports read the latest effective row and can show the history.
- Each entry stores `source_from_ts`, `source_to_ts` and `rule_version`, so it can be recomputed and compared.

## 6. Alerts and alternative plans

| Category | Examples | Default severity |
|---|---|---|
| Health | Coolant over limit, low oil pressure, active DM1 fault | Critical |
| Security | Movement outside hours, geofence exit, tracker tamper | Critical |
| Safety | Expired operator certificate at ignition, failed pre-start item | High |
| Operations | Idle over threshold, route deviation, late arrival | Medium |
| Commercial | Contract cap at 90 %, off-hire overdue, invoice variance | Medium |
| Delivery | ETA slip, rejected load, missing proof of delivery | Medium |
| Device | Tracker offline, low backup battery, GPS quality | Low |

Lifecycle: `open → acknowledged → assigned → resolved`, with `snoozed` and `suppressed` as side states. Every transition is an `alert_event`.

- **Deduplication:** one open alert per `(rule, asset)`; repeats raise a counter.
- **Cooldown:** a resolved alert cannot reopen within the rule's cooldown.
- **Escalation:** if not acknowledged in *n* minutes, notify the next role; channels fall back push → SMS → voice, with provider receipts stored.
- **Suppression:** maintenance windows and site closures mute matching rules.

### Plan ranking

When a machine fails with a crew waiting, candidates are gathered (owned machines of the same class, re-sequencing the task, short-term hire from vendors) and scored:

```
total_cost(option) = mobilisation + hourly_cost × expected_hours
                   + exposure_per_h × delay_hours(option)
                   + penalty(option)
score(option)      = w_cost × norm(total_cost) + w_time × norm(eta) + w_risk × risk(option)
risk(option)       = service due soon, operator not certified for the class, route restrictions, vendor reliability
```

Presets change the weights: Balanced (0.5 / 0.3 / 0.2), Fastest (0.2 / 0.6 / 0.2), Cheapest (0.7 / 0.1 / 0.2). The chosen option, who chose it and the score breakdown are stored.

## 7. Security: RBAC, audit, 2FA, API

### 7.1 Tenant isolation

- `tenant_id` on every row; PostgreSQL row-level security policies read `current_setting('app.tenant_id')`, set per request from the verified token.
- Cross-tenant visibility exists only through `asset_share` rows with a scope and an end date.
- Automated tests run every endpoint as tenant A against tenant B data and must return nothing.
- Object storage keys are prefixed by tenant; signed URLs expire in 5 minutes.

### 7.2 Role matrix

| Capability | Owner / admin | Fleet manager | Dispatcher | Site manager | Mechanic | Finance | Operator | Customer |
|---|---|---|---|---|---|---|---|---|
| View map and assets | All | All | All | Own sites | All | All | Own machine | Shared assets |
| Edit assets, assignments | Yes | Yes | Assignments | Own sites | No | No | No | No |
| Acknowledge and resolve alerts | Yes | Yes | Yes | Own sites | Health | Commercial | No | No |
| Choose an alternative plan | Yes | Yes | Yes | Request | No | No | No | No |
| Work orders | Yes | Yes | View | Raise | Full | View | Raise defect | No |
| Rates, contracts, ledger, invoices | Yes | View | No | No | No | Full | No | No |
| Approve or dispute invoices | Yes | No | No | No | No | Yes | No | No |
| Users, roles, API keys, SSO | Yes | No | No | No | No | No | No | No |
| Export data | Yes | Yes | No | Own sites | No | Yes | No | Own reports |

Permissions are strings (`asset.read`, `ledger.approve`, …) attached to roles; tenants can clone and adjust roles. Site scope narrows any role to named sites.

### 7.3 Authentication and 2FA

- Email and password with Argon2id, breached-password check, lockout with back-off.
- **2FA:** TOTP and WebAuthn passkeys. Mandatory for Owner, Admin and Finance; tenant policy can require it for everyone. Ten single-use recovery codes.
- **Step-up:** rate changes, invoice approval, API-key creation, role changes and immobilise commands ask for a fresh second factor.
- SSO through OIDC and SAML (Entra ID, Google Workspace, Okta) with SCIM provisioning on the Enterprise plan.
- Sessions: 15-minute access token, rotating refresh token, device list with remote sign-out.
- Operators sign in on mobile with a phone number and one-time code, then a device-bound key.

### 7.4 Audit

- Every write, sign-in, export, permission change and data view of commercial records is logged with actor, IP, device, before and after.
- Hash-chained and append-only, as for the ledger. Retained 7 years by default; exportable to the tenant's SIEM.
- The UI shows the trail in place: on an alert, a ledger line, a work order, an asset.

### 7.5 API plan

- REST under `/v1`, described by OpenAPI 3.1; cursor pagination; `Idempotency-Key` on writes.
- Auth: OAuth 2.0 client credentials or scoped API keys (`assets:read`, `telemetry:read`, `ledger:read`, `alerts:write`, …).
- Rate limits per key (default 600 requests a minute) with `429` and `Retry-After`.
- Webhooks for `alert.opened`, `alert.resolved`, `geofence.entered`, `delivery.accepted`, `ledger.entry.created`, `invoice.reconciled`; HMAC-SHA-256 signature, retries with back-off for 24 h, replay from the console.
- Bulk: CSV and Parquet exports; ISO 15143-3 (AEMP 2.0) feed out, so customers' other systems can read the fleet.

| Method | Path | Purpose |
|---|---|---|
| GET | `/v1/assets?status=&site=&ownership=` | Fleet register |
| GET | `/v1/assets/{id}/telemetry?from=&to=&resolution=` | Readings and roll-ups |
| GET | `/v1/assets/{id}/intervals?from=&to=` | Working, idle and off intervals |
| POST | `/v1/assignments` | Assign an asset to a site, operator and cost code |
| GET | `/v1/alerts?state=open` · POST `/v1/alerts/{id}/ack` | Alert queue |
| POST | `/v1/alerts/{id}/plans/{option}/choose` | Record the chosen plan |
| GET | `/v1/contracts/{id}/ledger?from=&to=` | Hours ledger |
| POST | `/v1/invoices/{id}/reconcile` | Match a supplier invoice to the ledger |
| POST | `/v1/devices/{id}/readings` | HTTPS ingest for partners |

### 7.6 Data protection

- TLS 1.2+ in transit; AES-256 at rest; per-tenant envelope keys in KMS for secrets and documents.
- Operator location is collected only while signed in to a machine or on shift; retention is configurable per tenant.
- Regional hosting (US, EU, AU) chosen at tenant creation. SOC 2 Type II is the target after general availability.

## 8. Scaling and reliability

Sizing assumption for the first year: 50,000 assets, average one message every 10 s while the engine is on (about 8 h a day), one every 15 min otherwise.

| Quantity | Estimate |
|---|---|
| Peak ingest | about 5,000 messages a second |
| Messages a day | about 150 million |
| Raw storage | about 10 GB a day before compression; about 1 GB after TimescaleDB compression |
| Live map update | 5 s target, 10 s at the 95th percentile |
| Alert latency | under 30 s from reading to notification |

- Gateways and stream workers scale horizontally; devices are partitioned by `device_id` so each asset's readings stay ordered.
- Continuous aggregates serve charts; raw queries are limited to 7 days from the UI.
- Read replicas for reports; nightly billing runs on a replica and writes through the ledger service only.
- Tenants above a size threshold can move to a dedicated database with no application change, because isolation is by policy.
- Targets: 99.9 % availability, recovery point 5 minutes, recovery time 1 hour, multi-AZ.

## 9. Roadmap and effort

Team: 1 tech lead, 2 backend, 2 frontend, 1 mobile, 1 QA, 1 designer (half time), 1 product manager (half time), 1 DevOps (half time). About 8.5 full-time equivalents; discovery runs with a core of five.

| Phase | Weeks | Outcome | Person-weeks |
|---|---|---|---|
| 0 · Discovery | 1–3 | Pilot fleet chosen, tracker shortlist tested on 5 machines, rate-card rules captured from two real contracts | 15 |
| 1 · Track (MVP) | 4–15 | Tenancy and roles, asset register, device gateway (2 tracker families + AEMP 2.0), live map, geofences, working and idle hours, basic alerts, operator mobile check-in | 102 |
| 2 · Bill | 16–25 | Rental contracts, hours ledger, supplier invoice reconciliation, chargebacks, subscription billing, finance role, exports | 85 |
| 3 · Decide | 26–35 | Rules engine with escalation, alternative-plan ranking, dispatch and proof of delivery, customer portal, maintenance work orders | 85 |
| 4 · Scale | 36–43 | SSO and SCIM, public API and webhooks, offline map packs, performance and security hardening, SOC 2 readiness | 68 |
| **Total** | **43 weeks** | | **about 355** |

| Workstream | Share of effort |
|---|---|
| Ingest and telemetry | 22 % |
| Web application | 24 % |
| Billing and ledger | 18 % |
| Alerts and planning | 12 % |
| Mobile | 10 % |
| Platform, security, DevOps | 9 % |
| QA and field testing | 5 % |

Pilot gates between phases: phase 2 starts when ledger hours agree with machine hour meters within 2 % on the pilot fleet for two weeks; phase 3 starts when one supplier invoice has been reconciled end to end with a real finance user.

## 10. Technical risks

| Risk | Impact | Mitigation |
|---|---|---|
| Mixed fleets expose different CAN data | Missing fuel or load on some machines | Capability matrix per make and model; fall back to ignition and motion rules; show "not reported" rather than zero. |
| Idle rule disputed by suppliers | Ledger not trusted | Rule and thresholds written into the contract record, versioned, and shown on every ledger line. |
| Late or duplicated data | Wrong hours | Event-time processing, idempotent keys, adjustment entries, nightly re-derivation check. |
| GPS drift at geofence edges | False arrivals and security alerts | Hysteresis, dwell time, HDOP threshold, corridor buffers. |
| Tenant data leak | Loss of trust, legal exposure | Database-enforced RLS, cross-tenant test suite, external penetration test before launch. |
| Alert fatigue | Real alerts ignored | Deduplication, cooldowns, exposure-ranked queue, weekly rule-noise report per tenant. |
| Connectivity on remote sites | Stale map, lost checks | Device buffering, offline-first mobile, "last seen" shown everywhere. |
| Tracker vendor lock-in | Cost and supply risk | Adapter layer with a common reading format; AEMP 2.0 as a second source. |
| Billing rule variety | Slow onboarding | Rate cards as data with a test harness; each new contract is run against past data before go-live. |
