<h1 align="center">🚗 Community Ride-Sharing Protocol (CRSP)</h1>

<p align="center">
  <b>Share the ride. Split the cost. Cut the traffic.</b><br/>
  A community ride-sharing platform that connects passengers with drivers on overlapping routes.
</p>

<p align="center">
  <a href="https://community-ride-share.vercel.app/"><img src="https://img.shields.io/badge/Live%20Demo-Vercel-000000?style=flat-square&logo=vercel&logoColor=white" alt="Live Demo" /></a>
  <img src="https://img.shields.io/badge/React-20232A?style=flat-square&logo=react&logoColor=61DAFB" alt="React" />
  <img src="https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Vite-646CFF?style=flat-square&logo=vite&logoColor=white" alt="Vite" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white" alt="Tailwind CSS" />
  <img src="https://img.shields.io/badge/Supabase-3ECF8E?style=flat-square&logo=supabase&logoColor=white" alt="Supabase" />
  <img src="https://img.shields.io/badge/Google_Maps-4285F4?style=flat-square&logo=googlemaps&logoColor=white" alt="Google Maps" />
</p>

<p align="center">
  <a href="https://community-ride-share.vercel.app/">🌐 Live Demo</a> &nbsp;•&nbsp;
  <a href="#-how-it-works">🔄 How It Works</a> &nbsp;•&nbsp;
  <a href="#-system-design">📐 System Design</a> &nbsp;•&nbsp;
  <a href="#-getting-started">⚡ Getting Started</a>
</p>

---

## 📖 Overview

CRSP helps people who travel the same way share one vehicle instead of driving separately. Drivers publish trips with available seats; passengers search by route and join a ride. The platform finds trips whose routes **overlap** with the passenger's journey and shows a fair **cost contribution** for the shared distance, which reduces fuel costs, traffic congestion, and emissions.

---

## ✨ Features

| 🧑‍🤝‍🧑 Passengers | 🚘 Drivers | ⚙️ Platform |
|---|---|---|
| Search rides by origin, destination, date, and seats | Publish trips with route, departure time, and seats | Secure authentication and user profiles |
| See matches ranked by route overlap | Manage seat availability | Role-based access control |
| View the shared route on a map | Manage passengers on each trip | Google Maps route visualization and location-based matching |
| Choose pickup and drop locations | Track trips on the map | Real-time ride tracking |
| Book seats and manage bookings | Save vehicles for quick trip posting | Responsive UI across devices |

### Role-specific access

- **Admin:** Admin Panel, profile, settings, and support.
- **Driver (Post a Ride):** Dashboard, Post a Ride, My Rides, profile, settings, and support.
- **Passenger (Book a Ride):** Dashboard, ride search, My Rides, tracking, payments, rewards, profile, settings, and support.

Navigation, direct page routes, and ride-creation/booking API actions are restricted by role. Admins are sent to the Admin Panel; drivers and passengers are sent to their dashboard when they open a page outside their role.

---

## 🔄 How It Works

```mermaid
flowchart LR
    A["🔎 Search<br/>origin · destination · date · seats"] --> B["🗺️ Match<br/>find trips with overlapping routes"]
    B --> C["📝 Book<br/>request seats on a trip"]
    C --> D["✅ Approve<br/>driver reviews the request"]
    D --> E["💳 Pay<br/>confirm the booking"]
    E --> F["🏁 Ride & Rate<br/>complete the trip, rate each other"]

    classDef step fill:#eff6ff,stroke:#3b82f6,color:#111827,stroke-width:1.5px
    class A,B,C,D,E,F step
```

The sections below break each step down in detail. The approval, payment, and rating steps are part of the documented system design (see [Roadmap](#-roadmap)).

---

## 🏗️ Architecture

```mermaid
flowchart LR
    U(["👤 Passenger / Driver"]) --> FE

    subgraph FE["Frontend · deployed on Vercel"]
        direction TB
        R["React + TypeScript<br/>Vite · Tailwind CSS · shadcn/ui"]
    end

    subgraph SB["Supabase"]
        direction TB
        EF["⚡ Edge Function<br/>calculate-route"]
    end

    FE <--> SB
    FE --> GM
    EF --> GM

    GM["🗺️ Google Maps Platform<br/>Maps JavaScript · Places · Directions · Geocoding"]

    style FE fill:#eff6ff,stroke:#93c5fd,color:#111827
    style SB fill:#ecfdf5,stroke:#6ee7b7,color:#111827
    classDef node fill:#ffffff,stroke:#64748b,color:#111827
    classDef maps fill:#fef3c7,stroke:#f59e0b,color:#111827
    class R,EF,U node
    class GM maps
```

---

## 🛠️ Tech Stack

| Layer | Technologies |
|---|---|
| **Frontend** | React, TypeScript, Vite, React Router, TanStack Query, React Hook Form, Zod |
| **UI** | Tailwind CSS, shadcn/ui (Radix UI), Lucide icons, Recharts |
| **Backend** | Supabase (`@supabase/supabase-js`) with the `calculate-route` edge function |
| **Maps** | Google Maps JavaScript API, Places API, Directions API, Geocoding API |
| **Hosting** | Vercel |

---

## 📐 System Design

The data model and workflows below document how CRSP is designed to work. Open any diagram's collapsible section for the complete attribute-level detail.

### 1. Data Model (Entity Relationship Diagram)

```mermaid
erDiagram
    USER ||--o{ VEHICLE : owns
    USER ||--o{ TRIP : drives
    USER ||--o{ BOOKING : requests
    USER ||--o{ RATING : gives
    USER ||--o{ RATING : receives
    USER ||--o{ AUDIT_LOG : performs

    VEHICLE ||--o{ TRIP : used_for
    TRIP ||--o{ MATCH : produces
    TRIP ||--o{ BOOKING : receives
    TRIP ||--o{ RATING : has
    BOOKING ||--o| PAYMENT : settled_by
    BOOKING ||--o{ RATING : unlocks
    TRIP ||--o{ AUDIT_LOG : audited_by
    BOOKING ||--o{ AUDIT_LOG : audited_by

    USER {
        ObjectId _id PK
        string name
        string email UK
        enum role
        boolean govtIdVerified
        number ratingAvg
    }

    VEHICLE {
        ObjectId _id PK
        ObjectId ownerId FK
        enum type
        string numberPlate
        number seatsTotal
    }

    TRIP {
        ObjectId _id PK
        ObjectId driverId FK
        ObjectId vehicleId FK
        string startLocation
        string endLocation
        date departureTime
        number seatsAvailable
        enum status
    }

    MATCH {
        ObjectId _id PK
        ObjectId tripId FK
        ObjectId passengerId FK
        number overlapDistanceKm
        number matchScore
        number costEstimate
    }

    BOOKING {
        ObjectId _id PK
        ObjectId tripId FK
        ObjectId passengerId FK
        number seatsRequested
        number costContribution
        enum status
    }

    PAYMENT {
        ObjectId _id PK
        ObjectId bookingId FK
        enum provider
        number amount
        enum status
    }

    RATING {
        ObjectId _id PK
        ObjectId tripId FK
        ObjectId bookingId FK
        ObjectId raterId FK
        ObjectId rateeId FK
        number score
    }

    AUDIT_LOG {
        ObjectId _id PK
        ObjectId actorId FK
        string action
        string targetType
        ObjectId targetId
    }

    ECO_STAT {
        number totalKmShared
        number totalCo2SavedKg
        number totalTripsCompleted
    }
```

<details>
<summary><b>📂 Show the full ER diagram with every attribute</b></summary>

```mermaid
erDiagram
    USER ||--o{ VEHICLE : owns
    USER ||--o{ TRIP : drives
    USER ||--o{ BOOKING : requests
    USER ||--o{ RATING : gives
    USER ||--o{ RATING : receives
    USER ||--o{ AUDIT_LOG : performs

    VEHICLE ||--o{ TRIP : used_for
    TRIP ||--o{ MATCH : produces
    TRIP ||--o{ BOOKING : receives
    TRIP ||--o{ RATING : has
    BOOKING ||--o| PAYMENT : settled_by
    BOOKING ||--o{ RATING : unlocks
    TRIP ||--o{ AUDIT_LOG : audited_by
    BOOKING ||--o{ AUDIT_LOG : audited_by

    USER {
        ObjectId _id PK
        string name
        string email UK
        string passwordHash
        string phone
        string gender
        enum role
        boolean govtIdVerified
        number ratingAvg
        number ratingCount
        number totalRidesAsDriver
        number totalRidesAsPassenger
        number totalCo2SavedKg
        date blockedAt
        date createdAt
        date updatedAt
    }

    VEHICLE {
        ObjectId _id PK
        ObjectId ownerId FK
        enum type
        string model
        string numberPlate
        number seatsTotal
        boolean active
        date createdAt
        date updatedAt
    }

    TRIP {
        ObjectId _id PK
        ObjectId driverId FK
        ObjectId vehicleId FK
        string startLocation
        string endLocation
        object startCoords
        object endCoords
        string routePolyline
        array routePoints
        number totalDistanceKm
        number estimatedDurationMinutes
        number estimatedFuelCost
        date departureTime
        number seatsTotal
        number seatsAvailable
        enum status
        date deletedAt
        date createdAt
        date updatedAt
    }

    MATCH {
        ObjectId _id PK
        ObjectId tripId FK
        ObjectId passengerId FK
        string requestHash
        number overlapDistanceKm
        number matchScore
        number costEstimate
        number detourMinutes
        object pickupSuggestion
        object dropSuggestion
        date createdAt
    }

    BOOKING {
        ObjectId _id PK
        ObjectId tripId FK
        ObjectId passengerId FK
        number seatsRequested
        string pickupLocation
        object pickupCoords
        string dropLocation
        object dropCoords
        number overlapDistanceKm
        number costContribution
        enum status
        date approvedAt
        date confirmedAt
        date cancelledAt
        date createdAt
        date updatedAt
    }

    PAYMENT {
        ObjectId _id PK
        ObjectId bookingId FK
        enum provider
        string providerOrderId
        string providerPaymentId
        number amount
        string currency
        enum status
        date verifiedAt
        string rawWebhookRef
        date createdAt
        date updatedAt
    }

    RATING {
        ObjectId _id PK
        ObjectId tripId FK
        ObjectId bookingId FK
        ObjectId raterId FK
        ObjectId rateeId FK
        enum roleContext
        number score
        string comment
        enum moderationStatus
        date createdAt
    }

    AUDIT_LOG {
        ObjectId _id PK
        ObjectId actorId FK
        string action
        string targetType
        ObjectId targetId
        object before
        object after
        string reason
        date createdAt
    }

    ECO_STAT {
        ObjectId _id PK
        number totalKmShared
        number totalCo2SavedKg
        number totalTripsCompleted
        date updatedAt
    }
```

</details>

### 2. End-to-End Ride Workflow

From search to rating, color-coded by phase. 🟦 steps · 🟨 decisions · 🟩 success · 🟥 failure.

```mermaid
flowchart TD
    subgraph P1["🔎 1 · Search"]
        A[User opens CRSP] --> B{Logged in?}
        B -->|No| C[Browse landing/search as guest]
        B -->|Yes| D[Load user profile and role]
        C --> E[Search ride]
        D --> E
        E --> F[Enter origin, destination, date, seats]
    end

    subgraph P2["🗺️ 2 · Route & Match"]
        G{Google Maps API key available?}
        H[Fetch Places and Directions route]
        I[Use mock seeded route]
        J[Decode passenger route polyline]
        K[Find open trips in time window]
        L[Run route overlap algorithm]
        M[Calculate overlap distance]
        N[Calculate cost contribution]
        O[Rank matches by match_score]
        P[Show TripFeed and map previews]
        G -->|Yes| H
        G -->|No| I
        H --> J
        I --> J
        J --> K --> L --> M --> N --> O --> P
    end

    subgraph P3["📝 3 · Booking & Approval"]
        Q{Passenger wants booking?}
        R[Continue browsing]
        S[Submit booking request]
        T[Booking status: pending_driver_approval]
        U[Driver sees approval queue]
        V{Driver approves?}
        W[Booking status: rejected]
        X[Atomic seat lock]
        Y{Seats available?}
        Z[Booking fails: seats unavailable]
        AA[Booking status: approved_pending_payment]
        Q -->|No| R
        Q -->|Yes| S
        S --> T --> U --> V
        V -->|Reject| W
        V -->|Approve| X
        X --> Y
        Y -->|No| Z
        Y -->|Yes| AA
    end

    subgraph P4["💳 4 · Payment"]
        AB[Create Razorpay order]
        AC[Passenger pays]
        AD{Payment verified?}
        AE[Booking status: payment_failed]
        AF[Payment status: captured]
        AG[Booking status: confirmed]
        AB --> AC --> AD
        AD -->|No| AE
        AD -->|Yes| AF --> AG
    end

    subgraph P5["🏁 5 · Trip & Ratings"]
        AH[Trip happens]
        AI[Driver/Admin marks completed]
        AJ[Booking status: completed]
        AK[Ratings unlocked]
        AL[Users rate each other]
        AM[Update user rating averages and eco stats]
        AH --> AI --> AJ --> AK --> AL --> AM
    end

    F --> G
    P --> Q
    AA --> AB
    AG --> AH

    classDef step fill:#eff6ff,stroke:#3b82f6,color:#111827
    classDef decision fill:#fef9c3,stroke:#eab308,color:#111827
    classDef success fill:#dcfce7,stroke:#22c55e,color:#111827
    classDef failure fill:#fee2e2,stroke:#ef4444,color:#111827
    class A,C,D,E,F,H,I,J,K,L,M,N,O,P,R,S,T,U,X,AA,AB,AC,AF,AH,AI,AK,AL,AM step
    class B,G,Q,V,Y,AD decision
    class AG,AJ success
    class W,Z,AE failure

    style P1 fill:#f8fafc,stroke:#cbd5e1,color:#111827
    style P2 fill:#f8fafc,stroke:#cbd5e1,color:#111827
    style P3 fill:#f8fafc,stroke:#cbd5e1,color:#111827
    style P4 fill:#f8fafc,stroke:#cbd5e1,color:#111827
    style P5 fill:#f8fafc,stroke:#cbd5e1,color:#111827
```

### 3. Booking Lifecycle

Every booking moves through these states. Only valid transitions are allowed.

```mermaid
stateDiagram-v2
    [*] --> pending_driver_approval: passenger requests booking
    pending_driver_approval --> rejected: driver rejects
    pending_driver_approval --> approved_pending_payment: driver approves + seats locked
    pending_driver_approval --> cancelled: passenger cancels

    approved_pending_payment --> confirmed: Razorpay payment verified
    approved_pending_payment --> payment_failed: payment failed
    approved_pending_payment --> cancelled: passenger/driver cancels + seats restored

    payment_failed --> approved_pending_payment: retry payment
    confirmed --> cancelled: allowed cancellation + policy check
    confirmed --> completed: trip completed
    completed --> [*]
    rejected --> [*]
    cancelled --> [*]

    classDef good fill:#dcfce7,stroke:#22c55e,color:#111827
    classDef bad fill:#fee2e2,stroke:#ef4444,color:#111827
    classDef warn fill:#fef9c3,stroke:#eab308,color:#111827
    classDef active fill:#eff6ff,stroke:#3b82f6,color:#111827
    class completed,confirmed good
    class rejected,cancelled bad
    class payment_failed warn
    class pending_driver_approval,approved_pending_payment active
```

### 4. Route Matching Pipeline

How a passenger's search is compared against open trips and ranked.

```mermaid
flowchart LR
    subgraph IN["📥 Input"]
        A[Passenger search request] --> B[Get passenger route]
        B --> C[Decode passenger polyline]
        C --> D[Load candidate open trips]
        D --> E[Decode driver trip polylines]
    end

    subgraph OV["📏 Overlap detection"]
        F[Compare points within 50 meters]
        G[Build continuous overlap segments]
        H[Calculate overlap_distance_km]
        F --> G --> H
    end

    subgraph SC["🎯 Scoring"]
        I[Calculate cost_estimate]
        J[Calculate time proximity score]
        K[Calculate detour penalty]
        L[match_score calculation]
        I --> J --> K --> L
    end

    subgraph OUT["📤 Output"]
        M[Sort ranked matches]
        N[Return matches to frontend]
        M --> N
    end

    E --> F
    H --> I
    L --> M

    classDef step fill:#eff6ff,stroke:#3b82f6,color:#111827
    class A,B,C,D,E,F,G,H,I,J,K,L,M,N step
    style IN fill:#f8fafc,stroke:#cbd5e1,color:#111827
    style OV fill:#fefce8,stroke:#fde047,color:#111827
    style SC fill:#f0fdf4,stroke:#86efac,color:#111827
    style OUT fill:#f8fafc,stroke:#cbd5e1,color:#111827
```

### 5. Payment and Confirmation Sequence

```mermaid
sequenceDiagram
    autonumber
    participant Passenger
    participant Web as Frontend
    participant API as Backend API
    participant DB as Database
    participant RZP as Razorpay
    participant Driver

    rect rgb(239, 246, 255)
    Note over Passenger,API: Booking request
    Passenger->>Web: Request booking
    Web->>API: POST /api/bookings
    API->>DB: Create booking pending_driver_approval
    DB-->>API: Booking created
    API-->>Web: Booking pending
    end

    rect rgb(254, 249, 195)
    Note over Driver,API: Driver approval and seat lock
    Driver->>Web: Approve booking
    Web->>API: PATCH /api/bookings/:id/approve
    API->>DB: Atomic decrement seatsAvailable
    DB-->>API: Seats locked
    API->>DB: Booking approved_pending_payment
    API-->>Web: Payment required
    end

    rect rgb(240, 253, 244)
    Note over Passenger,RZP: Payment and verification
    Passenger->>Web: Start payment
    Web->>API: POST /api/payments/razorpay/order
    API->>RZP: Create order
    RZP-->>API: order_id
    API->>DB: Create Payment created
    API-->>Web: Razorpay order details

    Passenger->>RZP: Complete payment
    RZP-->>Web: payment_id + signature
    Web->>API: POST /api/payments/razorpay/verify
    API->>API: Verify signature
    API->>DB: Payment captured
    API->>DB: Booking confirmed
    API-->>Web: Booking confirmed
    end
```

### 6. Admin Moderation Flow

```mermaid
flowchart TD
    A[Admin logs in] --> B[Admin dashboard]
    B --> C[View users]
    B --> D[View trips]
    B --> E[View bookings/payments]
    B --> F[View audit logs]

    C --> G{User suspicious?}
    G -->|Yes| H[Block user]
    G -->|No| I[Leave active]

    D --> J{Trip unsafe or invalid?}
    J -->|Yes| K[Flag or block trip]
    J -->|No| L[Leave open]

    E --> M{Payment dispute?}
    M -->|Yes| N[Inspect booking and payment history]
    M -->|No| O[No action]

    H --> P[Create AuditLog]
    K --> P
    N --> P

    classDef step fill:#eff6ff,stroke:#3b82f6,color:#111827
    classDef decision fill:#fef9c3,stroke:#eab308,color:#111827
    classDef action fill:#fee2e2,stroke:#ef4444,color:#111827
    classDef log fill:#dcfce7,stroke:#22c55e,color:#111827
    classDef idle fill:#f1f5f9,stroke:#94a3b8,color:#111827
    class A,B,C,D,E,F step
    class G,J,M decision
    class H,K,N action
    class P log
    class I,L,O idle
```

### 7. Collection Reference

Attribute-level reference for every collection. Click to expand.

<details>
<summary><b>👤 User</b></summary>

| Attribute | Type | Key | Connected To | Purpose |
|---|---:|---|---|---|
| `_id` | ObjectId | Primary Key | `Vehicle.ownerId`, `Trip.driverId`, `Booking.passengerId`, `Rating.raterId`, `Rating.rateeId`, `AuditLog.actorId` | Unique user identity. |
| `name` | String | - | UI profile, trip cards | User display name. |
| `email` | String | Unique | Auth login | Login identifier. |
| `passwordHash` | String | - | Auth service | Secure hashed password. |
| `phone` | String | - | Profile/contact | Optional contact info. |
| `gender` | String | - | Profile/safety filters | Optional profile field. |
| `role` | Enum | Indexed | Admin middleware, protected routes | Controls passenger, driver, admin permissions. |
| `govtIdVerified` | Boolean | - | TripCard/Profile trust badge | Shows verification trust signal. |
| `ratingAvg` | Number | - | TripCard/Profile | Average received rating. |
| `ratingCount` | Number | - | Rating aggregation | Number of ratings received. |
| `totalRidesAsDriver` | Number | - | Profile/stats | Driver ride history count. |
| `totalRidesAsPassenger` | Number | - | Profile/stats | Passenger ride history count. |
| `totalCo2SavedKg` | Number | - | Eco stats | Personal environmental impact. |
| `blockedAt` | Date | - | Admin moderation | Blocks access when set. |
| `createdAt`, `updatedAt` | Date | - | Audit/debug | Record lifecycle. |

</details>

<details>
<summary><b>🚘 Vehicle</b></summary>

| Attribute | Type | Key | Connected To | Purpose |
|---|---:|---|---|---|
| `_id` | ObjectId | Primary Key | `Trip.vehicleId` | Unique vehicle identity. |
| `ownerId` | ObjectId | Foreign Key | `User._id` | Vehicle owner/driver. |
| `type` | Enum | - | Trip creation | Car, bike, or auto. |
| `model` | String | - | Trip detail UI | Vehicle display. |
| `numberPlate` | String | - | Safety/admin | Vehicle verification detail. |
| `seatsTotal` | Number | - | Trip seat defaults | Max seats vehicle can offer. |
| `active` | Boolean | - | Trip posting | Prevent inactive vehicle use. |
| `createdAt`, `updatedAt` | Date | - | Audit/debug | Record lifecycle. |

</details>

<details>
<summary><b>🗺️ Trip</b></summary>

| Attribute | Type | Key | Connected To | Purpose |
|---|---:|---|---|---|
| `_id` | ObjectId | Primary Key | `Match.tripId`, `Booking.tripId`, `Rating.tripId` | Unique trip identity. |
| `driverId` | ObjectId | Foreign Key | `User._id` | Driver who posted the trip. |
| `vehicleId` | ObjectId | Foreign Key | `Vehicle._id` | Vehicle used for trip. |
| `startLocation` | String | - | Search/UI | Human-readable origin. |
| `endLocation` | String | - | Search/UI | Human-readable destination. |
| `startCoords` | Object | 2dsphere | Maps/search | Origin latitude/longitude. |
| `endCoords` | Object | 2dsphere | Maps/search | Destination latitude/longitude. |
| `routePolyline` | String | - | Maps/matching | Encoded Google route. |
| `routePoints` | Array | - | Matching service | Decoded route points for overlap. |
| `totalDistanceKm` | Number | - | Cost formula | Full trip distance. |
| `estimatedDurationMinutes` | Number | - | Search/matching | Trip duration estimate. |
| `estimatedFuelCost` | Number | - | Cost formula/payment | Driver-entered or estimated fuel cost. |
| `departureTime` | Date | Indexed | Match filtering | Time-based search. |
| `seatsTotal` | Number | - | Booking limit | Original offered seats. |
| `seatsAvailable` | Number | Indexed | Booking lock | Available seats after approvals. |
| `status` | Enum | Indexed | Search/admin | draft, open, full, completed, cancelled, flagged, blocked. |
| `deletedAt` | Date | - | Soft delete | Preserve historical records. |
| `createdAt`, `updatedAt` | Date | - | Audit/debug | Record lifecycle. |

</details>

<details>
<summary><b>🎯 Match</b></summary>

| Attribute | Type | Key | Connected To | Purpose |
|---|---:|---|---|---|
| `_id` | ObjectId | Primary Key | - | Unique match record. |
| `tripId` | ObjectId | Foreign Key | `Trip._id` | Candidate driver trip. |
| `passengerId` | ObjectId | Foreign Key Optional | `User._id` | User who searched, if logged in. |
| `requestHash` | String | Indexed | Match cache/debug | Repeatable search signature. |
| `overlapDistanceKm` | Number | - | Cost calculation | Shared route distance. |
| `matchScore` | Number | - | Ranking | Match quality score. |
| `costEstimate` | Number | - | Booking/payment | Estimated passenger contribution. |
| `detourMinutes` | Number | - | Ranking | Pickup/drop inconvenience. |
| `pickupSuggestion` | Object | - | Booking form | Suggested pickup point. |
| `dropSuggestion` | Object | - | Booking form | Suggested drop point. |
| `createdAt` | Date | - | Debug/cache expiry | Match creation time. |

</details>

<details>
<summary><b>📝 Booking</b></summary>

| Attribute | Type | Key | Connected To | Purpose |
|---|---:|---|---|---|
| `_id` | ObjectId | Primary Key | `Payment.bookingId`, `Rating.bookingId` | Unique booking identity. |
| `tripId` | ObjectId | Foreign Key | `Trip._id` | Trip being booked. |
| `passengerId` | ObjectId | Foreign Key | `User._id` | Passenger requesting seat. |
| `seatsRequested` | Number | - | Seat locking | Number of seats requested. |
| `pickupLocation` | String | - | Driver/passenger UI | Pickup address. |
| `pickupCoords` | Object | - | Maps/matching | Pickup coordinates. |
| `dropLocation` | String | - | Driver/passenger UI | Drop address. |
| `dropCoords` | Object | - | Maps/matching | Drop coordinates. |
| `overlapDistanceKm` | Number | - | Cost/payment | Shared distance for this booking. |
| `costContribution` | Number | - | Payment | Amount passenger pays. |
| `status` | Enum | Indexed | Workflow | pending_driver_approval, approved_pending_payment, confirmed, cancelled, completed, rejected, payment_failed. |
| `approvedAt` | Date | - | Workflow audit | Driver approval timestamp. |
| `confirmedAt` | Date | - | Workflow audit | Payment-confirmed timestamp. |
| `cancelledAt` | Date | - | Workflow audit | Cancellation timestamp. |
| `createdAt`, `updatedAt` | Date | - | Audit/debug | Record lifecycle. |

</details>

<details>
<summary><b>💳 Payment</b></summary>

| Attribute | Type | Key | Connected To | Purpose |
|---|---:|---|---|---|
| `_id` | ObjectId | Primary Key | - | Unique payment identity. |
| `bookingId` | ObjectId | Foreign Key | `Booking._id` | Booking being settled. |
| `provider` | Enum | - | Payment service | razorpay, stripe, manual. |
| `providerOrderId` | String | Indexed | Razorpay order | Provider order reference. |
| `providerPaymentId` | String | Indexed Optional | Razorpay payment | Provider payment reference. |
| `amount` | Number | - | Payment verification | Amount charged. |
| `currency` | String | - | Payment verification | Usually INR. |
| `status` | Enum | Indexed | Booking confirmation | created, pending, captured, failed, refunded. |
| `verifiedAt` | Date | - | Security/audit | Signature verification time. |
| `rawWebhookRef` | String | - | Debug/audit | Reference to webhook payload/log. |
| `createdAt`, `updatedAt` | Date | - | Audit/debug | Record lifecycle. |

</details>

<details>
<summary><b>⭐ Rating</b></summary>

| Attribute | Type | Key | Connected To | Purpose |
|---|---:|---|---|---|
| `_id` | ObjectId | Primary Key | - | Unique rating identity. |
| `tripId` | ObjectId | Foreign Key | `Trip._id` | Completed trip. |
| `bookingId` | ObjectId | Foreign Key | `Booking._id` | Completed booking that unlocks rating. |
| `raterId` | ObjectId | Foreign Key | `User._id` | User giving rating. |
| `rateeId` | ObjectId | Foreign Key | `User._id` | User receiving rating. |
| `roleContext` | Enum | - | Trust display | driver or passenger context. |
| `score` | Number | - | Rating aggregation | 1 to 5 score. |
| `comment` | String | - | Profile/admin | Optional feedback. |
| `moderationStatus` | Enum | - | Admin moderation | visible, hidden, flagged. |
| `createdAt` | Date | - | Audit/debug | Rating creation time. |

</details>

<details>
<summary><b>🧾 AuditLog</b></summary>

| Attribute | Type | Key | Connected To | Purpose |
|---|---:|---|---|---|
| `_id` | ObjectId | Primary Key | - | Unique audit event. |
| `actorId` | ObjectId | Foreign Key Optional | `User._id` | User/admin/system actor. |
| `action` | String | Indexed | Admin dashboard | Action name. |
| `targetType` | String | Indexed | Admin dashboard | User, Trip, Booking, Payment, Rating. |
| `targetId` | ObjectId | Indexed | Related record | Target record ID. |
| `before` | Object | - | Audit comparison | State before action. |
| `after` | Object | - | Audit comparison | State after action. |
| `reason` | String | - | Admin notes | Moderation or cancellation reason. |
| `createdAt` | Date | - | Audit timeline | Event time. |

</details>

<details>
<summary><b>🔗 Relationship matrix</b></summary>

| From Table.Attribute | To Table.Attribute | Relationship | Meaning |
|---|---|---|---|
| `Vehicle.ownerId` | `User._id` | Many vehicles to one user | A user owns vehicles. |
| `Trip.driverId` | `User._id` | Many trips to one user | A driver posts many trips. |
| `Trip.vehicleId` | `Vehicle._id` | Many trips to one vehicle | A vehicle can be reused across trips. |
| `Match.tripId` | `Trip._id` | Many matches to one trip | A trip can appear in many passenger searches. |
| `Match.passengerId` | `User._id` | Many matches to one user | Logged-in passenger search history. |
| `Booking.tripId` | `Trip._id` | Many bookings to one trip | A trip can receive multiple bookings. |
| `Booking.passengerId` | `User._id` | Many bookings to one user | A passenger can request many rides. |
| `Payment.bookingId` | `Booking._id` | One payment to one booking | A booking is settled by payment. |
| `Rating.tripId` | `Trip._id` | Many ratings to one trip | Completed trip context. |
| `Rating.bookingId` | `Booking._id` | Many ratings to one booking | Booking unlocks rating rights. |
| `Rating.raterId` | `User._id` | Many ratings from one user | User gives ratings. |
| `Rating.rateeId` | `User._id` | Many ratings to one user | User receives ratings. |
| `AuditLog.actorId` | `User._id` | Many audit logs by one user | Actor performs auditable action. |

</details>

<details>
<summary><b>⚡ Recommended indexes</b></summary>

| Collection | Index | Reason |
|---|---|---|
| `users` | `{ email: 1 } unique` | Fast login and duplicate prevention. |
| `users` | `{ role: 1, blockedAt: 1 }` | Admin filtering. |
| `vehicles` | `{ ownerId: 1 }` | Fetch driver vehicles. |
| `trips` | `{ status: 1, departureTime: 1 }` | Search open trips by date/time. |
| `trips` | `{ driverId: 1, departureTime: -1 }` | Driver trip history. |
| `trips` | `{ startCoords: "2dsphere" }` | Origin geospatial search. |
| `trips` | `{ endCoords: "2dsphere" }` | Destination geospatial search. |
| `bookings` | `{ tripId: 1, status: 1 }` | Driver approval queue. |
| `bookings` | `{ passengerId: 1, createdAt: -1 }` | Passenger booking history. |
| `payments` | `{ bookingId: 1 } unique` | One active settlement per booking. |
| `payments` | `{ providerOrderId: 1 }` | Payment verification lookup. |
| `ratings` | `{ raterId: 1, bookingId: 1, rateeId: 1 } unique` | Prevent duplicate ratings. |
| `auditlogs` | `{ targetType: 1, targetId: 1, createdAt: -1 }` | Entity audit history. |

</details>

---

## ⚡ Getting Started

**Prerequisites:** Node.js 18 or newer, npm, MongoDB running, and a Google Maps API key.

```bash
# 1. Clone the repository
git clone https://github.com/Karthik01-k/community-ride-share.git
cd community-ride-share

# 2. Install frontend and backend dependencies
npm install
npm --prefix server install

# 3. Add your Google Maps API key (see GOOGLE_MAPS_SETUP.md)
echo "VITE_GOOGLE_MAPS_API_KEY=your_api_key_here" > .env.local

# 4. Configure the backend environment
# Copy server/.env.example to server/.env and configure MongoDB (and NVIDIA_NIM_API_KEY for chatbot use)
```

The Google Maps key needs these APIs enabled: **Maps JavaScript**, **Places**, **Directions**, and **Geocoding**. Full steps are in [GOOGLE_MAPS_SETUP.md](./GOOGLE_MAPS_SETUP.md).

### Start the app (VS Code terminals)

Open the `community-ride-share` repository folder in VS Code. Start each service in its own integrated terminal, with both terminals working from the repository root:

**Terminal 1 — frontend**

```powershell
npm run dev -- --port 8082
```

**Terminal 2 — backend**

```powershell
npm --prefix server run dev
```

Keep both terminals open. The app is at [http://localhost:8082](http://localhost:8082); the backend API listens on port `5000`. MongoDB must be running before starting the backend.

| Script | What it does |
|---|---|
| `npm run dev -- --port 8082` | Start the Vite frontend |
| `npm --prefix server run dev` | Start the backend API |
| `npm run build` | Create a production build |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run ESLint |

### NVIDIA NIM chatbot

The support chatbot uses NVIDIA NIM's OpenAI-compatible API. Copy `server/.env.example` to `server/.env`, set `NVIDIA_NIM_API_KEY`, and start the backend using the Terminal 2 command above. The default model is `nvidia/nemotron-3.5-lightning-30b-a3b`; set `NVIDIA_NIM_MODEL` to another chat model enabled for your NIM API key if needed. Keep the API key on the server, never in a `VITE_` variable. The chatbot can search matching rides, prepare a route in the Post a Ride form, and only sends a booking request after the user explicitly confirms it.

---

## 📁 Project Structure

```text
community-ride-share/
├── public/                  # Static assets
├── src/                     # React + TypeScript application source
├── supabase/                # Supabase backend configuration and edge functions
├── GOOGLE_MAPS_SETUP.md     # Google Maps API setup guide
├── index.html               # App entry point
├── package.json             # Scripts and dependencies
├── vite.config.ts           # Vite configuration
├── tailwind.config.ts       # Tailwind CSS configuration
└── tsconfig*.json           # TypeScript configuration
```

<!--
📸 Add screenshots to make this README stand out:
1. Create a docs/screenshots/ folder and add images (home, ride search, map view, booking).
2. Then add a section like this:

## 📸 Screenshots
| Search & Match | Map View | Booking |
|---|---|---|
| ![Search](docs/screenshots/search.png) | ![Map](docs/screenshots/map.png) | ![Booking](docs/screenshots/booking.png) |
-->

---

## 🗺️ Roadmap

- [x] Authentication, profiles, ride search, and seat booking
- [x] Google Maps route visualization and location-based matching
- [ ] Driver approval queue and atomic seat locking
- [ ] Online payments with Razorpay
- [ ] Ratings and reviews after completed trips
- [ ] Admin moderation dashboard with audit logs
- [ ] In-app chat between drivers and passengers

The design for the unchecked items is documented in [System Design](#-system-design).

---

## 👨‍💻 Author

**Kurra Karthik** · Software Engineer

[![GitHub](https://img.shields.io/badge/GitHub-Karthik01--k-181717?style=flat-square&logo=github&logoColor=white)](https://github.com/Karthik01-k)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-Kurra_Karthik-0A66C2?style=flat-square&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/kurra-karthik-ba69142ba/)
[![Portfolio](https://img.shields.io/badge/Portfolio-kurra--karthik--portfolio-1F3864?style=flat-square&logo=vercel&logoColor=white)](https://kurra-karthik-portfolio.vercel.app)

---

<p align="center">If you find this project useful, consider giving it a ⭐</p>
