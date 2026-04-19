# Intel Fusion Dashboard

A web-based Multi-Source Intelligence Fusion Dashboard that ingests and visualizes OSINT, HUMINT, and IMINT data on an interactive geospatial map.

![Tech Stack](https://img.shields.io/badge/React-Vite-blue) ![Backend](https://img.shields.io/badge/Node.js-Express-green) ![DB](https://img.shields.io/badge/MongoDB-Atlas-brightgreen) ![Map](https://img.shields.io/badge/Leaflet-OpenStreetMap-orange)

## Features

- **Interactive Map**: Leaflet.js terrain map with color-coded markers (Blue=OSINT, Green=HUMINT, Red=IMINT)
- **Multi-Source Data Ingestion**: Upload CSV, Excel, JSON files via drag-and-drop
- **Image Upload (IMINT)**: Upload satellite/surveillance imagery with geo-coordinates
- **Manual Entry**: Add intelligence points manually with confidence scoring
- **Hover & Click**: Popup previews on hover, detailed side panel on click
- **Real-time Filters**: Toggle OSINT/HUMINT/IMINT layers on/off
- **Stats Dashboard**: Live counts and summary statistics

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 19, Vite, Tailwind CSS, Leaflet.js, react-leaflet |
| Backend | Node.js, Express.js, Multer, csv-parser, xlsx |
| Database | MongoDB (Atlas or Local) |
| Icons | Lucide React |

## Prerequisites

- [Miniconda](https://docs.conda.io/en/latest/miniconda.html) or [Anaconda](https://www.anaconda.com/)
- [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) account (free tier) **or** local MongoDB installation

## Setup & Installation

### 1. Create and activate the conda environment

```bash
conda create -n vj_node -y
conda install -n vj_node -c conda-forge nodejs -y
```

### 2. Install dependencies

```bash
conda activate vj_node

# Navigate to the project root directory
cd path\to\intel-fusion-dashboard

# Install root dependencies
npm install

# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ..\frontend
npm install
```

### 3. Configure MongoDB

Edit `backend/.env` and set your MongoDB connection string:

```env
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/intel_fusion_dashboard?retryWrites=true&w=majority
PORT=5000
UPLOAD_DIR=./uploads
```

> **Note:** If your password contains special characters (like `#`, `@`, `%`), URL-encode them (e.g., `#` becomes `%23`).

### 4. Seed the database (30 sample data points)

```bash
cd path\to\intel-fusion-dashboard\backend
npm run seed
```

Expected output:
```
Connected to MongoDB
Cleared existing data
Seeded 30 intelligence points:
  OSINT: 10
  HUMINT: 10
  IMINT: 10
Seed completed successfully!
```

## Running the Application

### Start both servers (backend + frontend)

```bash
cd path\to\intel-fusion-dashboard
npm run dev
```

This starts:
- **Backend** on http://localhost:5000
- **Frontend** on http://localhost:5173

Open **http://localhost:5173** in your browser.

### Start servers individually

```bash
# Backend only
cd backend && npm run dev

# Frontend only (in another terminal)
cd frontend && npm run dev
```

## Project Structure

```
intel-fusion-dashboard/
├── package.json                  # Root config (concurrently)
├── .gitignore
├── README.md
│
├── backend/
│   ├── server.js                 # Express entry point (port 5000)
│   ├── .env                      # MongoDB URI & config
│   ├── config/
│   │   └── db.js                 # MongoDB connection
│   ├── models/
│   │   └── IntelligencePoint.js  # Unified data schema
│   ├── routes/
│   │   ├── intelligenceRoutes.js # CRUD + stats + bulk APIs
│   │   └── uploadRoutes.js       # CSV/JSON/Excel/Image upload
│   ├── middleware/
│   │   ├── errorHandler.js       # Global error handler
│   │   └── validateCoordinates.js
│   ├── seed/
│   │   ├── seedData.js           # 30 sample intelligence points
│   │   └── sample_data/          # Sample CSV & JSON files
│   └── uploads/
│       ├── images/               # Uploaded IMINT images
│       └── temp/                 # Temp files during parsing
│
└── frontend/
    ├── vite.config.js            # Vite + Tailwind + API proxy
    └── src/
        ├── App.jsx               # Main dashboard layout
        ├── index.css             # Tailwind + Leaflet styles
        ├── services/
        │   └── api.js            # Axios API service layer
        └── components/
            ├── Sidebar.jsx       # Filters, stats, upload button
            ├── MapView.jsx       # Leaflet map with markers
            ├── StatsBar.jsx      # Top statistics bar
            ├── UploadPanel.jsx   # Drag-drop upload modal
            └── DetailPanel.jsx   # Right-side detail view
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/intelligence` | Get all points (supports `?type=OSINT&status=active&search=keyword`) |
| GET | `/api/intelligence/stats/summary` | Get counts by type and status |
| GET | `/api/intelligence/:id` | Get single point |
| POST | `/api/intelligence` | Create a point |
| POST | `/api/intelligence/bulk` | Bulk create points |
| PUT | `/api/intelligence/:id` | Update a point |
| DELETE | `/api/intelligence/:id` | Delete a point |
| POST | `/api/upload/image` | Upload JPG/JPEG/PNG image |
| POST | `/api/upload/csv` | Upload & parse CSV file |
| POST | `/api/upload/json` | Upload & parse JSON file |
| POST | `/api/upload/excel` | Upload & parse Excel file |
| GET | `/api/health` | Health check |

## Usage Guide

### Viewing Data
- **Pan & Zoom** the map to explore intelligence points across India
- **Toggle filters** in the sidebar to show/hide OSINT, HUMINT, or IMINT layers
- **Click a marker** to open the detail panel with full information
- **Hover a marker** to see a quick popup preview

### Uploading Data

#### File Upload (CSV/Excel/JSON)
1. Click **"Upload Data"** in the sidebar
2. Drag-and-drop a CSV, Excel, or JSON file
3. Preview the parsed data in the table
4. Click **"Import to Dashboard"** to save all records

Required columns in your file: `title`, `latitude`, `longitude`, `type` (OSINT/HUMINT/IMINT)

#### Image Upload (IMINT)
1. Click **"Upload Data"** → **"Image (IMINT)"** tab
2. Drop a JPG/JPEG/PNG image
3. Fill in title, latitude, and longitude
4. Click **"Upload IMINT Data"**

#### Manual Entry
1. Click **"Upload Data"** → **"Manual Entry"** tab
2. Select intelligence type, fill in details
3. Set confidence level with the slider
4. Click **"Create Intelligence Point"**

## Sample Data Files

Test files are available in `backend/seed/sample_data/`:
- `sample_osint.csv` - 5 OSINT records
- `sample_humint.json` - 5 HUMINT records

Upload these via the dashboard to test the ingestion pipeline.
