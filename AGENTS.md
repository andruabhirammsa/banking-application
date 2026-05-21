# OpenCode - Project Configuration (AGENTS.md)

## Context
This is **Kisan Bank**, a full-stack digital banking application tailored for farmers, providing secure financial services including account management, fund transfers, loans, and transaction history.

## Architecture
The repository is structured with a single React frontend and two separate backend options (Node.js/Express and Java Spring Boot).

## Tech Stack
### Frontend (`client/` directory)
- **Framework:** React 18 + Vite
- **Styling:** Tailwind CSS
- **Other:** React Router, Axios, Lucide React, React Context API

### Primary Backend (`server/` directory)
- **Framework:** Node.js / Express.js
- **Database:** MySQL with Sequelize ORM
- **Auth:** JWT + Bcrypt
- **Other:** Nodemailer for emails

### Alternative Backend (`server-java/` directory)
- **Framework:** Java Spring Boot 3.2
- **Database:** MySQL with Spring Data JPA
- **Auth:** Spring Security + JWT
- **Other:** Lombok, Maven

## Project Boundaries & Structure
- `/client`: Contains the entire React frontend code. Code changes affecting UI should be done here.
- `/server`: Contains the node.js backend REST API, database models, controllers, and email logic.
- `/server-java`: Contains the Spring Boot alternative REST API. It mirrors the endpoints from `/server`.

## Guidelines for AI Agent
1. **Analyze First:** Before modifying or adding features, consider which backend architecture currently runs and verify whether the modifications should target the Node.js or Java backend.
2. **Path Awareness:** Automatically switch into the respective application folder `client/`, `server/`, or `server-java/` before executing scripts like `npm install`, `npm run build`, `mvn package`, etc.
3. **Keep styling consistent:** Ensure all frontend additions leverage Tailwind CSS utility classes and modern React Context patterns rather than custom vanilla CSS.
4. **Environment Variables:** The `.env` file should be placed inside `server/` when working with the Node backend.

## Quick Run Commands
- **Start Node Backend**: `cd server && npm run dev`
- **Start Java Backend**: `cd server-java && mvn spring-boot:run`
- **Start Frontend Server**: `cd client && npm run dev`
