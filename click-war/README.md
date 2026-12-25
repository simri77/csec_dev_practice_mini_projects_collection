# ⚔️ Click War

**One Button. One World. Endless Competition.**

Click War is a competitive web application where users contribute to a global click counter, track their personal clicks, and compete on a leaderboard.

The project is being developed as part of a Buildathon, with a focus on implementing practical backend engineering, authentication, security, caching, and CI/CD.

## 🚀 Planned Features

- Google OAuth2/OIDC authentication.
- User and Admin roles.
- Protected API routes.
- Secure access and refresh-token management.
- Global click counter.
- Personal click statistics.
- Top players leaderboard.
- Redis caching with TTL.
- Visible cache HIT/MISS indicators.
- Admin controls.

## 🛠️ Technology Stack

| Technology | Purpose |
|---|---|
| React | Frontend |
| TypeScript | Type safety |
| Node.js | Runtime |
| Express.js | Backend API |
| PostgreSQL | Persistent database |
| Redis | Caching and temporary OAuth state |
| Docker | Local infrastructure |
| GitHub Actions | CI/CD |

## 📁 Project Structure

```text
click-war/
├── frontend/
│   └── React + TypeScript application
│
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   └── google.ts
│   │   ├── db/
│   │   │   └── schema.sql
│   │   ├── middleware/
│   │   ├── routes/
│   │   │   └── auth.routes.ts
│   │   ├── services/
│   │   │   └── oauth.service.ts
│   │   └── server.ts
│   ├── tests/
│   ├── .env.example
│   └── package.json
│
├── .github/
│   └── workflows/
│
├── docker-compose.yml
├── .gitignore
└── README.md
```

## ⚙️ Getting Started

### Prerequisites

- Node.js 20+
- npm
- Docker
- Git

### 1. Clone the repository

```bash
git clone YOUR_REPOSITORY_URL
cd click-war
```

### 2. Configure environment variables

Create the root environment file:

```bash
cp .env.example .env
```

Configure PostgreSQL credentials.

Configure backend variables:

```bash
cp backend/.env.example backend/.env
```

Add your Google OAuth credentials and authentication secrets when configuring authentication.

**Never commit `.env` files or expose credentials.**

### 3. Start PostgreSQL and Redis

```bash
docker compose up -d
```

### 4. Install backend dependencies

```bash
cd backend
npm install
```

### 5. Start the backend

```bash
npm run dev
```

Backend URL:

```text
http://localhost:3000
```

Health endpoint:

```text
http://localhost:3000/health
```

## 🗄️ Database

The application currently uses PostgreSQL with the following tables:

- `users`: stores user identity and roles.
- `refresh_sessions`: stores hashed refresh-token session records and rotation metadata.

## 🔐 Authentication

The authentication system is being developed using Google OpenID Connect.

The planned security flow includes:

- OAuth state validation.
- OIDC nonce validation.
- PKCE (S256).
- Short-lived access tokens.
- Refresh-token rotation.
- Refresh-token reuse detection.
- HTTP-only authentication cookies.
- Role-based authorization.

## ⚡ Redis

Redis is used for temporary OAuth transactions and will also provide application caching.

Planned caching features:

- Cached global statistics.
- Cached leaderboard.
- TTL-based expiration.
- Visible cache HIT/MISS responses.

## 🛡️ Security Requirements

The project aims to implement:

- XSS protection.
- CSRF protection.
- Strict CORS configuration.
- Secure cookie settings.
- Input validation.
- Dependency vulnerability scanning.
- Environment-based secret management.

## 🔄 CI/CD

GitHub Actions will automate:

- Backend builds.
- Frontend builds.
- Automated tests.
- Dependency security checks.

The pipeline will run on every push.

## 📍 Development Progress

- [x] Project initialization.
- [x] React + TypeScript frontend setup.
- [x] Express + TypeScript backend setup.
- [x] PostgreSQL Docker configuration.
- [x] Redis Docker configuration.
- [x] Backend health endpoint.
- [x] Google OAuth client configuration.
- [x] Authentication database schema.
- [x] OAuth login initiation.
- [x] OAuth state, nonce, and PKCE generation.
- [x] Temporary OAuth transaction storage in Redis.
- [ ] Google callback and identity verification.
- [ ] User registration and login.
- [ ] Access-token generation and validation.
- [ ] Refresh-token rotation and reuse detection.
- [ ] Role-based authorization.
- [ ] Click counter API.
- [ ] Leaderboard API.
- [ ] Redis statistics caching.
- [ ] Frontend implementation.
- [ ] Security hardening and testing.
- [ ] GitHub Actions CI/CD.
- [ ] Deployment.

## 🎯 Project Goal

Build a small but secure, functional, and competitive application that demonstrates real-world software engineering practices through authentication, authorization, database management, caching, security, and automation.

---


**Built with curiosity, competition, and code. ⚔️**