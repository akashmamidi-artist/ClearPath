# ClearPath — Ambulance Corridor Clearance Platform

> **Saving lives one green light at a time.**
> When an ambulance is dispatched, ClearPath automatically finds traffic police officers along the route,
> notifies them instantly, and gives the driver a live GO / WAIT / FIND-ALTERNATIVE recommendation.

---

## Architecture

```
eureka-server       (8871) — Service registry
api-gateway         (8990) — JWT auth, routing
auth-service        (8181) — Users, roles, locations  → DB: clearpath_auth
clearpath-service   (8182) — Corridors, checkpoints   → DB: clearpath_core
notification-service(8183) — Alerts & notifications   → DB: clearpath_notifications
frontend            (5173) — React + Vite
```

## Roles

| Role             | Capability                                              |
|------------------|---------------------------------------------------------|
| AMBULANCE_DRIVER | Create corridor requests, see live clearance status     |
| TRAFFIC_POLICE   | Receive alerts, update intersection (CLEARING/CLEARED/BLOCKED) |
| DISPATCHER       | Monitor all active corridors in real-time               |
| REPORTER         | Report road incidents                                   |
| ADMIN            | Full access + user management                           |

---

## How to Run

### 1. Start services (in order)

```bash
# 1 — Eureka
cd eureka-server && mvn spring-boot:run

# 2 — Gateway
cd api-gateway && mvn spring-boot:run

# 3 — Auth
cd auth-service && mvn spring-boot:run

# 4 — Core (clearpath-service)
cd clearpath-service && mvn spring-boot:run

# 5 — Notifications
cd notification-service && mvn spring-boot:run

# 6 — Frontend
cd frontend && npm run dev
```

### 2. Open the app

```
http://localhost:5173
```

---

## How the Green Corridor Works

1. **Ambulance driver** creates a corridor request (GPS location + hospital coordinates)
2. **clearpath-service** interpolates 8 waypoints along the route
3. For each waypoint, it calls auth-service to find the nearest TRAFFIC_POLICE officer (within 4km radius)
4. De-duplicated officers are saved as **checkpoints** (max 12)
5. Each officer receives an **instant notification** via notification-service
6. Officers open the app → tap **UPDATE CHECKPOINT STATUS** → choose CLEARING / CLEARED / BLOCKED
7. After each update, the **clearance score** (0–100) is recalculated:
   - CLEARED = 100 pts, CLEARING = 60 pts, PENDING = 30 pts, BLOCKED = 0 pts
8. **Recommendation** is sent back to the driver:
   - Score ≥ 65 → **🟢 GO**
   - Any CLEARING → **🟡 WAIT**
   - Majority BLOCKED → **🔴 FIND ALTERNATIVE**
9. Driver's screen auto-refreshes every 8 seconds

---

## JWT Secret

```
ClearPathAmbulanceCorridorPlatformSecretKey2024VerySecure!
```

---

## Database

MySQL (root/root) — databases auto-created:
- `clearpath_auth`
- `clearpath_core`
- `clearpath_notifications`

---

## Testing the Flow

1. Register as **Ambulance Driver** → note the lat/lon
2. Register 3–4 users as **Traffic Police** → go to Profile → set lat/lon near the planned route
3. Login as Ambulance Driver → Request Corridor → enter hospital coordinates
4. Login as each Traffic Officer → see the assignment → tap "CLEARED"
5. Watch the driver's screen score go up to 🟢 GO
