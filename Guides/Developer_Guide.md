
# DEVELOPER GUIDE

## 1. Project Overview
### 1.1 Architecture
AMPLE follows a strictly layered architecture (based on the Software Design Specification) using Vanilla JavaScript (ES6 Modules).
- **Adapters**: Interact with external systems (Leaflet Maps, Browser Geolocation).
- **Domain**: Core business logic (Visit Detection math, Privacy rules, Social mock database).
- **Controllers**: Coordinate workflows between the UI and Domain services.
- **Presentation**: Handle UI rendering and DOM manipulation.
- **Repositories**: The only layer allowed to read/write persistent data.

### 1.2 Technology Stack
- **Frontend**: HTML5, CSS3, Vanilla JavaScript (ES6+)
- **Map Engine**: Leaflet.js with OpenStreetMap
- **Storage**: Browser Local Storage API
- **External APIs**: HTML5 Geolocation API, FileReader API (for photos)

## 2. Project Structure
```text
AMPLE/
├── js/
│   ├── adapters/         # locationAdapter.js, mapAdapter.js
│   ├── controllers/      # visitController.js
│   ├── domain/           # visitDetectionService.js, privacyService.js, socialService.js
│   ├── presentation/     # historyView.js, mapView.js, visitDetail.js
│   └── repositories/     # visitRepository.js
├── Guides/               # User_Manual.md, Developer_Guide.md
├── pics/                 # .jpg images
├── index.html            # Main HTML shell
├── style.css             # UI Styles
└── README.md
```
## 3. Getting Started
### 3.1 Prerequisites
- Modern web browser (Chrome 90+, Firefox 88+, Safari 14+)
- Code editor (VS Code recommended)
- Local server for development (cannot run via file:// due to ES6 modules)

### 3.2 Setup & Running Instructions
#### Option1: Visual Studios Code
1. Open the project folder in VS Code.
2. Install the Live Server extension.
3. Right-click index.html and select "Open with Live Server".
#### Option2: Python HTTP Server
bash:
> python -m http.server 8000
- Opens http://localhost:8000 in your browser

## 4. Core Logic & Services
### 4.1 VisitDetectionService (js/domain/visitDetectionService.js)
**Purpose:** Evaluates GPS readings to suggest visits.
**Methods:**
-  processLocation(reading, place): Compares distance and dwell time. Returns a candidate suggestion if thresholds are met.
-  _isValidReading(reading): Rejects stale or invalid coordinates.
-  _isInCooldown(placeId): Prevents duplicate prompts.

### 4.2 VisitRepository (js/repositories/visitRepository.js)
*Purpose:* Manages data persistence. Data is stored in localStorage isolated by username (e.g., ample_visits_maria).
*Methods:*
- createVisit(visitData): Validates required fields and saves a new visit.
- getVisits(): Fetches local visits and merges them with hardcoded seed data.
- deleteVisit(visitId): Removes a visit.

### 4.3 SocialService (js/domain/socialService.js)
**Purpose:** Simulates a backend for social features.
**Methods:**
- login(username): Sets the active user.
- sendFriendRequest(toUser): Adds a pending request.
- getFeed(): Returns public visits from accepted friends only.

### 4.4 Adapters and Fail-safes
- **Map Adapter (`js/adapters/mapAdapter.js`)**
The map defaults to the coordinates of Cleveland State University (`41.5015, -81.6750`) if the Geolocation API is denied or times out. This ensures the UI doesn't break and still allows the user to manually add visits or view previously saved ones.
- **Image Uploads (VisitMedia)**
Images are processed using the `FileReader` API and converted to Base64 strings before being stored in LocalStorage. There is no folder restriction for the user; they can pick any image from their device. Developers should note that LocalStorage has a strict ~5MB limit, so massive images will trigger a `QuotaExceededError` which the repository catches and displays as a toast notification to the user.
- **Manual Visit Fallback**
A floating action button (`#btn-manual-add`) is present on the map screen. If a user dismisses a detected prompt but still wants to log a visit, this button allows them to manually open the Visit Details form. If GPS is unavailable at that moment, it attaches the default Cleveland coordinates to the manual visit so it still appears on the map.

## 5. Testing Guidelines
- **Location Detection Tests:** In app.js, set dwellSeconds: 5 and radiusMeters: 20 for fast testing.
- **Privacy Tests:** Log in as Maria, accept Alex's request, and verify that Alex's "CSU West Garage" (private) does not appear in the feed, but "Gochujang" (public) does.
- **Duplicate Prompt Tests:** Ensure the 5-minute cooldown prevents the suggestion modal from popping up twice for the same place.

## 6. Deployment
### 6.1 Netlify (Recommended)
1. Drag and drop the entire AMPLE folder into the Netlify dashboard.
2. Netlify.app will automatically serve the site securely via HTTPS (required for Geolocation API).

### 6.2 GitHub Pages
- Push your code to a GitHub repository.
- Go to Settings -> Pages.
- Set the branch to main and click Save.
