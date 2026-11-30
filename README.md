# MAHSR Connect – One Journey. One Platform.

**NavUtkarsh × Leo Club of Tarapur Hackathon 2026**  
**Problem Statement 01: Transport and Mobility**

MAHSR Connect is a single, mobile-first passenger application built exclusively for the **Mumbai–Ahmedabad High-Speed Rail (MAHSR)** bullet train corridor. It accompanies passengers across every stage of the journey lifecycle:
$$\text{Plan} \longrightarrow \text{Book} \longrightarrow \text{Navigate} \longrightarrow \text{Board} \longrightarrow \text{Travel} \longrightarrow \text{Arrive}$$

> **Important Notice:** All schedules, timings, train numbers, fares, stations, and platform assignments are **simulated for prototype and demonstration purposes**.

---

## 🚄 Key Features

### 1. Journey Planner (Home Screen)
- Interactive origin and destination selectors covering all **12 MAHSR stations**:
  *Mumbai BKC, Thane, Virar, Boisar, Vapi, Bilimora, Surat, Bharuch, Vadodara, Anand, Ahmedabad, Sabarmati.*
- Date selection, passenger counter (1 to 4 passengers), and Executive vs Business class toggles.
- Direction-aware train filtering (UP vs DOWN) ensuring only trains that halt at both chosen stations are displayed.
- Sorting by **Earliest departure**, **Fastest duration**, and **Cheapest fare**.
- Expandable intermediate halts table showing scheduled timings and platform assignments.

### 2. Interactive Seat & Coach Booking
- Horizontal coach selector (`E1-E2` Executive, `B1-B8` Business).
- Real-time seat map featuring a **2–2 aerodynamic layout** (Window A, B | C, D Window).
- Seat status indicators: Available, Booked, Selected, and **Accessible/Wheelchair-friendly seating** (Row 1).
- Dynamic selection counter enforcing passenger limits.

### 3. Passenger Details & Digital QR Ticketing
- Multi-passenger form with full input validation (Name, Age, Gender, Contact).
- Transparent fare breakdown (Base fare computed from mileage + 5% GST).
- Realistic 2-second banking payment gateway simulation.
- Instant **QR-Ticket Generation** using `qrcode.js` encoding verified JSON journey metadata for automated turnstile scanners.
- Persistent session storage in `localStorage` so "My Ticket" persists across reloads.

### 4. Live Train Status & Progression Timeline
- Vertical animated station timeline tracking the train's current position, departure, and arrival timestamps.
- Telemetry indicators showing simulated 300–320 km/h cruising speed and live delay tracking.

### 5. Platform & Boarding Guidance
- Station platform display, boarding countdown, and coach positioning diagram showing where each coach stops along the platform length.
- Live platform-change detection: simulated platform shifts (e.g. Platform 1 $\rightarrow$ Platform 2) update the UI dynamically.

### 6. Station Navigation & Accessibility
- Step-by-step route guidance: **Entry $\rightarrow$ Security $\rightarrow$ Platform $\rightarrow$ Coach $\rightarrow$ Seat**.
- Facility directory: lounges, food courts, restrooms, ATMs, and EV parking.
- Transport integration (Pre-paid taxi and app ride-share zones).
- Special Assistance: One-tap wheelchair request with staff dispatch confirmation.

### 7. Glanceable Journey Mode
- High-contrast HUD interface designed for in-transit viewing.
- Displays current location, next station ETA, remaining travel time, destination progress bar, and recent announcements.

---

## 🌟 Innovation Features

### A. Predictive Delay Engine
A rule-based predictive model analyzing three live operational variables:
1. **Time of Day:** Peak commute hours (07:00–10:00 & 17:00–20:00) increase congestion risk.
2. **Weather Simulation:** Dynamic weather factors (Clear, Rain on coastal sectors, or Fog).
3. **Network Congestion:** Station platform and corridor occupancy density.

Produces a **Delay Risk Rating** (Low, Medium, High) with estimated delay minutes and visualizes expected delays per upcoming station stop using **Chart.js**.

### B. Multilingual Accessibility (i18n)
- Seamless real-time language switching between **English (EN)**, **Hindi (हि)**, and **Marathi (म)**.
- Translates every UI element, notification, stepper label, station guide, and assistant query without reloading.
- Automatically preserves the user's preferred language in local storage.

### C. Context-Aware Smart Assistant ("Ask MAHSR") & Voice Input
- Built-in floating chat assistant with keyword and context extraction.
- Capable of resolving live journey questions:
  - *"Which platform?"*
  - *"Where is my seat?"*
  - *"When do I reach?"*
  - *"Is my train delayed?"*
  - *"Where is the nearest restroom?"*
  - *"How do I get a wheelchair?"*
- Integrated microphone button powered by the **Web Speech API** for hands-free voice inquiries (with graceful fallback).

---

## 🛠️ Tech Stack & Architecture

- **Frontend:** Plain HTML5, CSS3, Vanilla JavaScript (ES6+).
- **Libraries (CDN Only):**
  - [qrcode.js](https://cdn.jsdelivr.net/npm/qrcodejs@1.0.0/qrcode.min.js) for QR ticket generation.
  - [Chart.js](https://cdn.jsdelivr.net/npm/chart.js@4.4.0/dist/chart.umd.min.js) for the station delay prediction graph.
  - [Google Fonts (Inter)](https://fonts.google.com/specimen/Inter) for modern typography.
- **Data Layer:** Local JSON datasets (`trains.json`, `stations.json`, `seats.json`, `station-guide.json`).
- **No frameworks, no build step, no external backend required.**

---

## 🎮 Train Simulator & Demo Controls

The application contains a built-in journey simulator (`js/simulator.js`) and a floating **Demo Controls** panel (bottom-right) designed specifically for judging and video presentations:

| Control | Description |
|---|---|
| **▶ Start / ⏸ Pause** | Starts or pauses the simulated journey clock. |
| **Speed (1× / 5× / 10× / 30×)** | Fast-forwards time (e.g. 5× speeds up 1 real second = 5 simulated minutes) allowing a full journey demo in under 2 minutes. |
| **→ Boarding** | Jumps directly to 6 minutes before departure to show the boarding announcement. |
| **→ Travel** | Skips directly to train departure and cruising speed (300 km/h). |
| **→ Destination** | Jumps to 12 minutes before destination arrival to test final approach alerts. |
| **⚠ Delay** | Manually triggers a simulated track congestion delay (+12 min) to show real-time UI reaction. |
| **↺ Reset** | Restores the simulator to initial state. |

---

## 🚀 How to Run Locally

You can serve the application with any static web server:

### Option 1: Python HTTP Server (Recommended)
Open a terminal in the `mahsr-connect/` directory and run:
```bash
python -m http.server 8000
```
Then visit: [http://localhost:8000](http://localhost:8000)

### Option 2: VS Code Live Server
1. Open the `mahsr-connect` folder in VS Code.
2. Right click `index.html` $\rightarrow$ **"Open with Live Server"**.

### Option 3: Node.js `npx serve`
```bash
npx serve .
```

---

## 📱 Mobile Frame & Responsive Design
- Optimized for standard mobile viewports (**390px** width).
- On desktop viewports, automatically renders inside a centered phone bezel mockup for clean screencasts and presentations.
