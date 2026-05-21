# Kisan Bank - Digital Banking Platform for Farmers 🌾

[![React](https://img.shields.io/badge/React-18-blue.svg)](https://reactjs.org/)
[![Node.js](https://img.shields.io/badge/Node.js-20-green.svg)](https://nodejs.org/)
[![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.2-orange.svg)](https://spring.io/projects/spring-boot)
[![MySQL](https://img.shields.io/badge/MySQL-8.0-purple.svg)](https://www.mysql.com/)

Kisan Bank is a full-stack digital banking application tailored for farmers, providing secure financial services including account management, fund transfers, loans, and transaction history. Supports dual backend architecture (Node.js/Express or Java Spring Boot) with a modern React frontend.

## ✨ Key Features

### 🔐 Authentication & Security
- JWT-based authentication with bcrypt password hashing
- Multi-step registration with KYC (Aadhaar, PAN verification)
- 4-step forgot password flow (Email + DOB + OTP + Reset)
- Role-based access (User/Admin)

### 💳 Core Banking
- Real-time account balance & transaction history
- Fund transfers between accounts
- Deposits, withdrawals & virtual debit cards
- Loan applications & management
- Admin dashboard for oversight

### 📱 User Experience
- Responsive design (mobile/desktop)
- React Context for state management
- Tailwind CSS for modern UI
- Lucide icons & smooth animations

### 🚀 Backend Capabilities
- Account creation & management
- Transaction processing & logging
- Email notifications
- Support ticket system

## 🛠️ Tech Stack

### Frontend (`client/`)
| Technology | Purpose |
|------------|---------|
| React 18 + Vite | UI Framework & Build Tool |
| Tailwind CSS | Styling |
| React Router | Routing |
| Axios | API Client |
| Lucide React | Icons |
| React Context | State Management |

### Backend Options

**Node.js/Express (`server/`)**
| Technology | Purpose |
|------------|---------|
| Express.js | API Server |
| Sequelize ORM | Database |
| MySQL | Database |
| Nodemailer | Emails |
| JWT + Bcrypt | Auth |

**Java Spring Boot (`server-java/`)**
| Technology | Purpose |
|------------|---------|
| Spring Boot 3.2 | API Server |
| Spring Data JPA | ORM |
| MySQL | Database |
| Spring Security + JWT | Auth |
| Lombok | Boilerplate Reduction |
| Maven | Build Tool |

## 📂 Project Structure

```
Banking/
├── client/                    # React Frontend
│   ├── public/               # Static assets
│   ├── src/
│   │   ├── components/       # Reusable UI
│   │   ├── context/          # State management
│   │   ├── pages/            # Views: Dashboard, Login, etc.
│   │   ├── App.jsx           # Root component
│   └── package.json
├── server/                    # Node.js Backend (Primary)
│   ├── config/               # DB & Email config
│   ├── controllers/          # Business logic
│   ├── middleware/           # Auth middleware
│   ├── models/               # Sequelize models
│   ├── routes/               # API routes
│   └── server.js
├── server-java/              # Java Spring Boot (Alternative)
│   ├── src/main/java/com/kisanbank/banking/
│   │   ├── controller/       # REST Controllers
│   │   ├── dto/              # Data Transfer Objects
│   │   ├── model/            # JPA Entities
│   │   ├── repository/       # Data Access
│   │   ├── security/         # JWT & Security
│   │   └── service/          # Business Services
│   ├── src/main/resources/
│   └── pom.xml
├── README.md                 # This file
└── package.json              # Root dependencies
```

## 🚀 Quick Start

### Prerequisites
- Node.js ≥18
- MySQL 8.0
- Java 17+ & Maven (for Java backend)
- Git

### 1. Clone Repository
```bash
git clone <repository-url>
cd Banking
```

### 2. Database Setup
1. Create MySQL database: `kisan_bank`
2. Update credentials in:
   - `server/config/database.js` (Node.js)
   - `server-java/src/main/resources/application.properties` (Java)

### 3. Run Node.js Stack (Recommended)
```bash
# Terminal 1: Backend
cd server
npm install
npm start

# Terminal 2: Frontend
cd ../client
npm install
npm run dev
```

**Access:** http://localhost:5173

### 4. Run Java Stack (Alternative)
```bash
# Backend
cd server-java
mvn spring-boot:run

# Frontend (same as above)
```

**Access:** http://localhost:8080 (Backend API) + Frontend

## 🧪 Testing Credentials
```
Email: test@example.com
Password: password123
```

## 🔧 Development

### Available Scripts
```bash
# Client
npm run dev      # Development server
npm run build    # Production build
npm run preview  # Preview build

# Server (Node.js)
npm start        # Production
npm run dev      # Development with nodemon

# Server (Java)
mvn spring-boot:run  # Development
mvn clean package    # Build JAR
```

### Environment Variables
Create `.env` in `server/`:
```
DB_HOST=localhost
DB_USER=root
DB_PASS=yourpassword
DB_NAME=kisan_bank
JWT_SECRET=your-super-secret-jwt-key
PORT=5000
EMAIL_USER=your@gmail.com
EMAIL_PASS=your-app-password
```

## 🤝 Contributing
1. Fork the repository
2. Create feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Open Pull Request

## 📄 License
This project is open-source under MIT License.

## 👥 Contact
**Kisan Bank Team**  
[GitHub](https://github.com/) | [Email](mailto:contact@kisanbank.com)

---

*Serving farmers with secure digital banking solutions across India 🇮🇳*

cd server
npm start

cd client
npm run dev
