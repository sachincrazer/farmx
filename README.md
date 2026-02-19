# 🌾 FarmX — AI-Powered Agriculture Marketplace

> Smart Farming. Direct Trading.

FarmX connects farmers directly with buyers and restaurants, eliminating middlemen, increasing farmer profits, reducing food waste, and optimizing agricultural logistics using AI-based predictive logic.

---

## 🗂 Folder Structure

```
farmx/
├── backend/
│   ├── controllers/
│   │   ├── authController.js       # Login, /me
│   │   ├── cropsController.js      # CRUD for crop listings
│   │   ├── ordersController.js     # Order management
│   │   └── aiController.js        # Price prediction, transport, waste alerts
│   ├── middleware/
│   │   └── auth.js                # Token generation & authentication
│   ├── models/
│   │   └── mockDb.js              # In-memory mock database (replaces MongoDB)
│   ├── routes/
│   │   └── index.js               # All REST API routes
│   ├── utils/
│   │   └── aiEngine.js            # AI logic: pricing, transport, waste risk
│   ├── .env.example
│   ├── package.json
│   └── server.js                  # Express entry point
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── UI.jsx             # Reusable: Modal, Toast, StatCard, Toggle, etc.
│   │   │   ├── Sidebar.jsx        # Navigation sidebar
│   │   │   └── CropCard.jsx       # Crop listing card component
│   │   ├── context/
│   │   │   └── AuthContext.jsx    # React auth state (login, logout, user)
│   │   ├── pages/
│   │   │   ├── LandingPage.jsx    # Public landing page
│   │   │   ├── LoginPage.jsx      # Login with role presets
│   │   │   ├── AppShell.jsx       # Authenticated app shell + routing
│   │   │   ├── FarmerDashboard.jsx # Farmer overview + add crop modal
│   │   │   ├── Marketplace.jsx    # Buyer crop browsing + order modal
│   │   │   ├── OrdersPage.jsx     # Order listing (farmer/buyer view)
│   │   │   ├── WasteAlertsPage.jsx # AI waste risk alerts
│   │   │   ├── TransportPage.jsx  # Transport pooling groups
│   │   │   └── AIPricingPage.jsx  # AI price prediction + chart
│   │   ├── utils/
│   │   │   └── api.js             # Fetch wrapper for all API calls
│   │   ├── App.jsx                # Router setup
│   │   ├── index.css              # Tailwind + custom component classes
│   │   └── main.jsx               # React entry
│   ├── index.html
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── package.json
│
└── README.md
```

---

## 🚀 Quick Start

### 1. Install Dependencies

```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

### 2. Configure Backend

```bash
cd backend
cp .env.example .env
# Edit .env if needed (defaults work for local dev)
```

### 3. Run Backend

```bash
cd backend
node server.js
# Server runs on http://localhost:5000
```

### 4. Run Frontend

```bash
cd frontend
npx vite
# App runs on http://localhost:5173
```

---

## 🔐 Demo Accounts

| Role       | Email                  | Password    |
|------------|------------------------|-------------|
| Farmer     | ravi@farm.com          | password123 |
| Buyer      | priya@buyer.com        | password123 |
| Restaurant | green@resto.com        | password123 |
| Admin      | admin@farmx.com        | admin123    |

---

## 📡 REST API Reference

| Method | Endpoint                      | Auth     | Description                     |
|--------|-------------------------------|----------|---------------------------------|
| POST   | /api/auth/login               | Public   | Login → returns token           |
| GET    | /api/auth/me                  | Required | Get current user profile        |
| GET    | /api/crops                    | Public   | List crops (filter: name/loc/price) |
| GET    | /api/crops/:id                | Public   | Get single crop                 |
| POST   | /api/crops                    | Farmer   | Create crop listing             |
| PUT    | /api/crops/:id                | Farmer   | Update crop                     |
| GET    | /api/orders                   | Required | Get orders (role-filtered)      |
| POST   | /api/orders                   | Buyer    | Place order                     |
| PUT    | /api/orders/:id/status        | Farmer   | Update order status             |
| GET    | /api/price-predict?cropName=  | Public   | AI price for one crop           |
| GET    | /api/price-predict/all        | Public   | AI prices for all crops         |
| GET    | /api/transport-optimize       | Required | Transport pooling groups        |
| GET    | /api/waste-alert              | Required | Waste risk analysis             |
| GET    | /api/admin/users              | Admin    | All users                       |

---

## 🤖 AI Engine

### Price Prediction
- Uses **seasonal multipliers** (Jan–Dec) based on Indian agricultural market patterns
- Applies **demand level adjustments** (low → 0.85x, very_high → 1.25x)
- Returns suggested price, confidence score (75–95%), range, and reasoning

### Transport Pooling
- Groups crops/orders by location
- Splits base delivery cost (₹800) among members
- Calculates per-member cost and savings percentage

### Waste Risk Analysis
- **Critical**: ≤2 days to harvest, <50% sold
- **High**: ≤5 days, <60% sold  
- **Medium**: ≤10 days, <70% sold
- Returns action suggestions and estimated financial loss

---

## 🏗 Production Upgrade Path

To scale FarmX for production:

1. **Database**: Replace `mockDb.js` with real MongoDB + Mongoose models
2. **Auth**: Replace mock tokens with `jsonwebtoken` (JWT)
3. **Images**: Add cloud storage (Cloudinary/S3) for crop photos
4. **Maps**: Integrate Google Maps / MapMyIndia for location-based transport grouping
5. **Payments**: Add Razorpay/UPI integration
6. **Push Notifications**: Firebase FCM for waste alerts
7. **AI**: Connect to actual price APIs (AGMARKNET/data.gov.in)

---

## 🛠 Tech Stack

| Layer      | Technology                    |
|------------|-------------------------------|
| Frontend   | React 18 + Vite + Tailwind CSS |
| Backend    | Node.js + Express             |
| Database   | Mock in-memory (MongoDB-ready) |
| Auth       | Custom token-based (JWT-ready) |
| AI Logic   | Rule-based (no paid APIs)     |
| Fonts      | Playfair Display + DM Sans    |
