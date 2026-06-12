# StayMate AI - Student Accommodation & Roommate Discovery Platform

StayMate AI is a student-focused, broker-free rental discovery platform designed to help students, interns, and working bachelors locate affordable accommodations near campus, match with compatible roommates, check neighborhood safety ratings, calculate monthly budgets, and consult an AI advisor.

---

## 🛠️ Technology Stack

* **Backend**: Spring Boot 3.3.0, Spring Security, JWT Authentication, Spring Data JPA
* **Database**: MySQL 8.x
* **Frontend**: React.js, Vite, Tailwind CSS, React Router, Lucide Icons
* **Maps**: OpenStreetMap + Leaflet.js
* **AI Integration**: Google Gemini API (Fallback Mock rule-engine built-in)

---

## 📁 Project Folder Structure

```text
Stay Mate/
├── backend/
│   ├── pom.xml
│   └── src/
│       └── main/
│           ├── java/com/staymate/
│           │   ├── config/
│           │   │   ├── DatabaseSeeder.java      # Seeder for demo data
│           │   │   └── SecurityConfig.java      # Spring Security configuration
│           │   ├── controller/                  # REST APIs
│           │   ├── dto/                         # Request / Response payloads
│           │   ├── model/                       # JPA Entity Models
│           │   ├── repository/                  # JPA Database Interfaces
│           │   ├── security/                    # JWT Filters and Providers
│           │   ├── service/                     # Business Services
│           │   └── StayMateApplication.java     # Boot entrypoint
│           └── resources/
│               └── application.properties       # Database & API configuration
│
└── frontend/
    ├── package.json
    ├── vite.config.js
    ├── tailwind.config.js
    ├── postcss.config.js
    ├── index.html
    └── src/
        ├── index.css
        ├── main.jsx
        ├── App.jsx
        ├── components/
        │   ├── Navbar.jsx
        │   ├── Footer.jsx
        │   └── ThemeToggle.jsx
        ├── services/
        │   └── api.js                           # Axios configuration and API lists
        └── pages/
            ├── Home.jsx
            ├── Login.jsx
            ├── Register.jsx
            ├── StudentDashboard.jsx             # Chatbot, Budget & Roommates
            ├── PropertySearch.jsx               # Sidebar + Leaflet map view
            ├── PropertyDetails.jsx               # Tour, essentials, reviews & host chat
            ├── Community.jsx                    # Forum discussions
            ├── Chat.jsx                         # Dynamic chat canvas
            ├── Wishlist.jsx                     # Stored room records
            ├── OwnerDashboard.jsx               # Occupancy calendar controls
            └── AdminDashboard.jsx               # verification workflow center
```

---

## 🚀 Setup & Execution Guide

### Prerequisite Checklist
1. **Java Runtime (JDK 17 or 21)** installed.
2. **MySQL Database Service** running locally on port `3306`.
3. **Node.js & NPM** installed (for compiling frontend React).

---

### Step 1: Database Setup

Log into your local MySQL CLI or work tool (MySQL Workbench, phpMyAdmin, DBeaver) and run the following command to bootstrap the database:

```sql
CREATE DATABASE staymate_db;
```

> [!NOTE]
> The database connection is configured in `backend/src/main/resources/application.properties` with credentials `root` / `root`. If your local database uses a different password (e.g. blank or custom), modify the `spring.datasource.password` field in that file.

---

### Step 2: Running the Spring Boot Backend

Open your terminal, navigate to the `backend/` directory, and start the Spring Boot app:

```bash
cd backend
mvn spring-boot:run
```

*Or open the `backend/` folder in your favorite IDE (IntelliJ IDEA, Eclipse, VS Code) and click **Run** on `StayMateApplication.java`.*

On first launch, Spring Boot JPA will automatically create all tables. The **`DatabaseSeeder`** runner will automatically seed sample properties, reviews, roommate requests, and users for testing!

---

### Step 3: Configure Gemini API Key (Optional)

To enable the chatbot to query the live Gemini LLM, set the environment variable before launching the backend:

**On Windows (Powershell):**
```powershell
$env:GEMINI_API_KEY="AIzaSyYourActualKeyHere..."
```

**On Linux / macOS:**
```bash
export GEMINI_API_KEY="AIzaSyYourActualKeyHere..."
```

*If no key is supplied, StayMate AI automatically switches to a built-in mock rental engine to answer student questions.*

---

### Step 4: Running the React Frontend

Open a new terminal window, navigate to the `frontend/` directory, install packages, and launch Vite's hot-reload server:

```bash
cd frontend
npm install
npm run dev
```

Open your browser and navigate to the local URL: **`http://localhost:5173`**

---

## 🔑 Demo Login Credentials for Testing

Use these accounts (pre-seeded with mock reviews, chats, roommate requests, and map listing pins) to test features:

1. **System Admin Account**:
   * **Email**: `admin@staymate.com`
   * **Password**: `admin123`
   * **Role**: Admin (can verify hosts, delete properties)

2. **Verified Property Owner**:
   * **Email**: `owner1@staymate.com`
   * **Password**: `owner123`
   * **Role**: Owner (has verified host badge, manages stays, edits calendar)

3. **Unverified Property Owner**:
   * **Email**: `owner2@staymate.com`
   * **Password**: `owner123`
   * **Role**: Owner (waiting for admin verification)

4. **Student User 1**:
   * **Email**: `student1@staymate.com`
   * **Password**: `student123`
   * **Role**: Student (wishlists stays, submits reviews, chats, asks AI)

5. **Student User 2**:
   * **Email**: `student2@staymate.com`
   * **Password**: `student123`
   * **Role**: Student (creates roommate requests, participates in forum boards)
