# RideBuddy - Complete Page and Functionality Sketch

This document starts with page-box sketches and navigation arrows. The page-by-page functionality notes follow the sketches.

## 1. Page connection sketch

```mermaid
flowchart TB
    Landing["Landing<br/>/"] --> Auth["Sign in / Sign up<br/>/auth"]

    Auth --> Passenger["Passenger Dashboard<br/>/dashboard"]
    Auth --> Driver["Driver Dashboard<br/>/dashboard"]
    Auth --> Admin["Admin Dashboard<br/>/admin"]

    subgraph Passenger_Flow["PASSENGER PAGES"]
        Passenger --> Find["Find Rides<br/>/find-rides"]
        Find --> Trip["Trip Details<br/>/trip/:id"]
        Trip --> Request["Request a Seat"]
        Request --> PassengerRides["My Rides<br/>/my-rides"]
        PassengerRides --> Payment["Payment<br/>/payment"]
        Payment --> PassengerRides
        PassengerRides --> Track["Track Ride<br/>/track"]
        Passenger --> Rewards["Rewards<br/>/rewards"]
    end

    subgraph Driver_Flow["DRIVER PAGES"]
        Driver --> Post["Post a Ride<br/>/post-ride"]
        Post --> DriverRides["My Rides<br/>/my-rides"]
        DriverRides --> Profile["Profile<br/>/profile"]
        Profile --> Review["Review Booking Requests"]
        Review --> Trip
        Driver --> Captain["Become Captain<br/>/become-captain"]
    end

    subgraph Admin_Flow["ADMIN PAGES"]
        Admin --> Manage["Manage Users, Trips,<br/>Bookings and Payments"]
    end

    Passenger --> Profile
    Passenger --> Settings["Settings<br/>/settings"]
    Driver --> Settings
    Admin --> Settings
    Passenger --> Support["Support<br/>/support"]
    Driver --> Support
    Admin --> Support
    Manage --> Profile
    Captain --> Admin
    UnknownURL["Any unknown URL"] --> NotFound["Not Found<br/>404"]
```

**Arrow guide:** arrows show the main navigation or action that leads from one screen to another. Passenger and driver dashboards share the `/dashboard` route, but show different content according to the signed-in role.

## 2. Page functionality (theory)

### Landing - `/`

**Purpose:** Introduce RideBuddy and let users enter the passenger or admin journey.

**Main functionality**
- Hero section and product introduction
- Route preview
- Vehicle shortcuts for Car, Bike, and Auto
- Platform stats and environmental impact
- Sign-in and sign-up entry buttons
- "Admin Owner" entry

**Connections**
- Passenger sign-in/sign-up -> `/auth?role=passenger`
- Vehicle card -> `/find-rides?vehicleType=...` when signed in
- Admin entry -> `/admin`
- Brand/logo -> landing hero

### Authentication - `/auth`

**Purpose:** Sign in or register as a passenger, driver, or admin.

**Main functionality**
- Passenger login/signup
- Driver/Captain login/signup
- Admin login only
- Email/password validation
- Demo credential fill
- Phone field during signup
- Role-based post-login redirect

**Connections**
- Back -> `/`
- Passenger -> `/find-rides`
- Driver -> `/post-ride`
- Admin -> `/admin`
- Become Captain entry -> `/become-captain`

## 3. Role dashboards

### Dashboard - `/dashboard`

**Purpose:** Personal home for passengers and drivers.

**Passenger functionality**
- Personalized greeting and CO2-saved badge
- Destination search
- Ride vehicle category cards
- Recent available rides
- Links to the full ride finder

**Driver functionality**
- Personalized greeting and CO2-saved badge
- List of recently posted rides
- Direct "Post a Ride" action
- Link to full posted rides

**Connections**
- Passenger search -> `/find-rides?to=...`
- Passenger categories -> `/find-rides?vehicleType=...`
- Ride card -> `/trip/:id`
- Driver -> `/post-ride`
- Driver -> `/my-rides`

## 4. Ride search and booking flow

### Find Rides - `/find-rides`

**Purpose:** Search and filter open community rides.

**Main functionality**
- Filter by pickup location
- Filter by destination
- Filter by date
- Filter by vehicle: All, Car, Bike, or Auto
- Sort by soonest, lowest fuel cost, or most seats
- Clear filters
- Empty-result state
- Load matching ride cards

**Connections**
- URL filters prefill search fields
- Ride card -> `/trip/:id`
- Dashboard vehicle shortcut -> preselected vehicle filter
- Dashboard destination search -> prefilled destination

### Trip Detail - `/trip/:id`

**Purpose:** Show a complete ride and allow a passenger to request a seat.

**Main functionality**
- Map and route polyline
- Distance and duration
- Estimated fare per seat
- Seats left
- Pickup, destination, and departure details
- Vehicle and number plate
- Driver identity, rating, and verification
- Seat quantity selector
- Booking cost estimate
- Existing booking status

**Passenger actions**
- Validate requested seats
- Prevent booking an own ride
- Create a booking request
- Return to `/my-rides`

**Driver actions**
- View ride details
- Review associated booking requests on Profile

**Connections**
- Back to previous page
- Passenger booking -> `/my-rides`
- Sign-in required -> `/auth`
- Owner/driver context -> `/dashboard`

### Booking lifecycle

```mermaid
stateDiagram-v2
    [*] --> Pending: Passenger requests seats
    Pending --> ApprovedPendingPayment: Driver approves
    Pending --> Rejected: Driver rejects
    ApprovedPendingPayment --> Confirmed: Passenger pays
    ApprovedPendingPayment --> Cancelled: Passenger cancels
    Confirmed --> Completed: Trip is completed
    Pending --> Cancelled: Passenger cancels
    Confirmed --> Cancelled: Passenger cancels
```

## 5. Driver publishing and management

### Post Ride - `/post-ride`

**Purpose:** Publish a shared ride route.

**Main functionality**
- Pickup location picker with coordinates
- Destination picker with coordinates
- Route calculation through the backend
- Route map preview
- Distance and estimated duration
- Vehicle selection: Car, Bike, or Auto
- Vehicle model and number plate
- Departure date/time
- Available passenger seat count
- Total fuel cost
- Validation for required locations, seats, and fuel cost

**Connections**
- Back -> `/dashboard`
- Successful submission -> `/my-rides`
- Authentication failure -> `/auth`

### My Rides - `/my-rides`

**Purpose:** Central booking and posted-trip management page.

**Passenger view**
- Upcoming
- Completed
- Cancelled
- Cancel eligible booking
- Pay for approved, unpaid booking
- Open the related trip
- Find more rides

**Driver view**
- Posted trips
- Available and total seats
- Pending booking request count
- Ride status and total fuel cost
- Link to Profile for booking request actions

**Connections**
- Posted trip -> `/profile`
- Passenger trip -> `/trip/:id`
- Pay -> `/payment?bookingId=:id`
- Book another ride -> `/find-rides`
- Post another ride -> `/post-ride`

### Become Captain - `/become-captain`

**Purpose:** Submit a driver/Captain application.

**Main functionality**
- Upload driving license
- Upload registration certificate
- Upload insurance
- Upload vehicle photos
- Maximum 5 MB per file
- Preview uploaded document
- Replace uploaded document
- Existing application status

**Connections**
- Back -> `/dashboard`
- Sign-in required -> `/auth`
- Successful submission -> `/dashboard`
- Admin can approve/reject in `/admin`

## 6. Payment and live ride

### Track Ride - `/track`

**Purpose:** Show a passenger's active ride status and safety options.

**Main functionality**
- Loads active booking
- Live route map when route data exists
- Driver name and rating
- Vehicle plate and model
- Call driver
- Open chat/support
- Estimated duration and distance
- Booking progress: Requested, Approved, Confirmed, Started, Complete

**Connections**
- Back -> `/dashboard`
- Safety link -> `/support`
- Chat support -> support chat
- No active booking -> preview state

### Payment - `/payment`

**Purpose:** Pay the fare share for an approved booking.

**Main functionality**
- Loads a selected booking
- Fare share calculation
- Platform fee and GST
- Total payable amount
- Payment methods:
  - Google Pay / UPI
  - Razorpay
  - Card
  - Cash

**Connections**
- Entry from `/my-rides?` as `/payment?bookingId=:id`
- Missing booking ID -> payment preview toast
- Successful payment -> `/my-rides`
- Back -> `/my-rides`

## 7. Account and support pages

### Profile - `/profile`

**Purpose:** Show account identity, statistics, rides, bookings, and driver requests.

**Passenger functionality**
- Profile identity and verification badge
- Ride, CO2, and rating statistics
- List of passenger bookings
- Open each booking trip

**Driver functionality**
- Profile identity and verification badge
- Posted rides, CO2, and rating statistics
- Booking requests for each posted ride
- Approve/reject requests
- Open trip details

**Admin functionality**
- Administrator card
- Link to Admin Panel

**Connections**
- Settings -> `/settings`
- Passenger booking -> `/trip/:id`
- Driver trip -> `/trip/:id`
- Empty state -> `/find-rides` or `/post-ride`
- Admin -> `/admin`

### Settings - `/settings`

**Purpose:** Manage personal preferences and account actions.

**Main functionality**
- Notification toggle
- Dark/light mode toggle
- Language selection
- Open Profile for privacy/account details
- Sign out
- Account deletion request routed to Support

**Connections**
- Back -> `/dashboard`
- Privacy/profile -> `/profile`
- Sign out -> `/auth`
- Account deletion request -> `/support`

### Support - `/support`

**Purpose:** Provide help, contact channels, and system status.

**Main functionality**
- Backend and MongoDB health indicator
- Call support
- Email support
- Open in-app chat assistant
- Expandable FAQ questions
- Send support message

**Connections**
- Back -> `/dashboard`
- Chat button -> global ChatAssistant
- Message submission -> MongoDB support API
- Safety links return here from Track Ride

### Rewards - `/rewards`

**Purpose:** Show referral rewards and sharing actions.

**Main functionality**
- Referral code
- Copy referral code
- Native share or clipboard invite fallback
- Total referral earnings
- Referral count
- Recent rewards

**Connections**
- Back -> `/dashboard`
- Invite link -> app origin

## 8. Administrative pages

### Admin Dashboard - `/admin`

**Purpose:** Owner-only platform operations.

**Main functionality**
- Platform KPIs: users, trips, bookings, revenue
- Refresh all data
- Users tab
- Trips tab
- Bookings tab
- Payments tab
- Audit logs tab
- Block/unblock users
- Verify/unverify IDs
- Approve/reject Captain applications
- Reopen, flag, or block trips

**Connections**
- Non-admin access redirects to `/dashboard`
- Signed-out access redirects to `/auth?role=admin`
- Profile and Settings are available in the role-specific navigation

## 9. Fallback page

### Not Found - `*`

**Purpose:** Handle unknown URLs.

**Main functionality**
- 404 message
- Return link to `/`

## 10. Shared application controls

Available inside protected app pages:

- Collapsible sidebar
- Role-filtered page links
- Brand/logo navigation
- Quick Jump search (`Ctrl/Cmd + K`)
- Notifications
- Mark all notifications read
- Dark/light theme
- Profile shortcut
- Sign out
- Global chat assistant

## 11. Role-to-page access matrix

| Page | Passenger | Driver | Admin |
|---|---:|---:|---:|
| `/` | Yes | Yes | Yes |
| `/auth` | Yes | Yes | Yes |
| `/dashboard` | Yes | Yes | No |
| `/find-rides` | Yes | No | No |
| `/post-ride` | No | Yes | No |
| `/my-rides` | Yes | Yes | No |
| `/track` | Yes | No | No |
| `/payment` | Yes | No | No |
| `/rewards` | Yes | No | No |
| `/become-captain` | Route is available in app but not part of role access list | Yes | No |
| `/profile` | Yes | Yes | Yes |
| `/settings` | Yes | Yes | Yes |
| `/support` | Yes | Yes | Yes |
| `/trip/:id` | Yes | Yes | No |
| `/admin` | No | No | Yes |

## 12. Passenger end-to-end sketch

```mermaid
flowchart TD
    A[Open Landing] --> B[Sign in or sign up]
    B --> C[Passenger Dashboard]
    C --> D[Search or filter rides]
    D --> E[Open Trip Detail]
    E --> F[Choose seat count]
    F --> G[Send booking request]
    G --> H[Wait for driver approval]
    H --> I[Open My Rides]
    I --> J[Approved: Pay Now]
    J --> K[Payment completed]
    K --> L[Booking confirmed]
    L --> M[Track Ride]
    M --> N[Trip complete]
```

## 13. Driver end-to-end sketch

```mermaid
flowchart TD
    A[Open Landing] --> B[Sign in or sign up as Driver]
    B --> C[Driver Dashboard]
    C --> D[Post Ride]
    D --> E[Enter route and vehicle details]
    E --> F[Calculate route and fuel estimate]
    F --> G[Publish ride]
    G --> H[My Rides / Posted]
    H --> I[Open Profile]
    I --> J[Review passenger requests]
    J --> K[Approve or reject]
    K --> L[Passenger completes payment]
```
