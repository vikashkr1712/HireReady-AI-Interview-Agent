# HireReady — AI Interview Agent

<div align="center">
  <img src="https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black" />
  <img src="https://img.shields.io/badge/Node.js-Express-339933?style=for-the-badge&logo=node.js&logoColor=white" />
  <img src="https://img.shields.io/badge/MongoDB-Atlas-47A248?style=for-the-badge&logo=mongodb&logoColor=white" />
  <img src="https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white" />
  <img src="https://img.shields.io/badge/TailwindCSS-4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" />
</div>

<br/>

> **HireReady** is a full-stack AI-powered mock interview platform. It generates role-specific interview questions, conducts voice-based interviews with a speaking AI avatar, evaluates your answers in real time, and provides detailed performance reports.

---

## ✨ Features

- 🎙️ **Voice Interview** — AI speaks questions aloud using browser speech synthesis; your answers are captured via speech recognition
- 🤖 **AI Evaluation** — Every answer is scored on Confidence, Communication & Correctness using OpenRouter LLMs
- 📄 **Resume Analysis** — Upload your PDF resume; AI auto-fills your role, skills and projects
- 📊 **Performance Reports** — Question-wise breakdown with charts and downloadable PDF report
- 💳 **Credits System** — Razorpay payment integration for purchasing more interview credits
- 🔐 **Google Auth** — Firebase Google Sign-In with JWT cookie sessions
- 🕓 **Interview History** — All past interviews saved and accessible from the dashboard
- 💻 **DSA Code Mode** — In-browser Monaco code editor with live execution via Piston API

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 19, Vite, TailwindCSS 4, Redux Toolkit, Framer Motion |
| Backend | Node.js, Express 5, MongoDB, Mongoose |
| Auth | Firebase Google OAuth, JWT (httpOnly cookies) |
| AI | OpenRouter API (Llama, Qwen, Gemma, Mistral — free models) |
| Payments | Razorpay |
| Code Execution | Piston API |
| File Handling | Multer, pdfjs-dist |

---

## 📁 Project Structure

```
├── client/               # React + Vite frontend
│   ├── src/
│   │   ├── components/   # Step1SetUp, Step2Interview, Step3Report, Navbar, etc.
│   │   ├── pages/        # Home, Auth, InterviewPage, History, Report, Profile, Pricing
│   │   ├── redux/        # Redux store + userSlice
│   │   └── utils/        # Firebase config
│   └── vercel.json       # Vercel SPA routing fix
│
└── server/               # Express backend
    ├── controllers/      # auth, user, interview, payment, execute
    ├── models/           # User, Interview, Payment schemas
    ├── routes/           # API route definitions
    ├── middlewares/      # isAuth (JWT), multer
    ├── services/         # OpenRouter AI, Razorpay
    └── config/           # MongoDB connection, token generator
```

---

## ⚙️ Local Development Setup

### Prerequisites
- Node.js 18+
- A MongoDB Atlas account
- A Firebase project (Google Auth enabled)
- An OpenRouter API key (free at openrouter.ai)

### 1. Clone the repo

```bash
git clone https://github.com/vikashkr1712/HireReady-AI-Interview-Agent.git
cd HireReady-AI-Interview-Agent
```

### 2. Setup the Server

```bash
cd server
npm install
```

Create `server/.env`:

```env
PORT=8000
NODE_ENV=development
MONGODB_URL=mongodb+srv://<user>:<password>@cluster.mongodb.net/interviewiq
JWT_SECRET=your_jwt_secret
OPENROUTER_API_KEY=sk-or-v1-xxxx
RAZORPAY_KEY_ID=rzp_test_xxxx
RAZORPAY_KEY_SECRET=xxxx
CLIENT_URL=http://localhost:5173
SERVER_URL=http://localhost:8000
```

```bash
npm run dev
```

### 3. Setup the Client

```bash
cd client
npm install
```

Create `client/.env`:

```env
VITE_SERVER_URL=http://localhost:8000
VITE_FIREBASE_APIKEY=your_firebase_api_key
VITE_RAZORPAY_KEY_ID=rzp_test_xxxx
```

```bash
npm run dev
```

---

## 🚀 Deployment

| Service | Platform |
|---|---|
| Frontend | [Vercel](https://vercel.com) |
| Backend | [Render](https://render.com) |
| Database | MongoDB Atlas |

### Render (Backend)
- Root Directory: `server`
- Build Command: `npm install`
- Start Command: `node index.js`
- Add all env variables from `server/.env` in the Render dashboard

### Vercel (Frontend)
- Root Directory: `client`
- Framework: Vite
- Add all env variables from `client/.env` in the Vercel dashboard

> After deploying both, update `CLIENT_URL` on Render to your Vercel URL, and update `VITE_SERVER_URL` on Vercel to your Render URL.

---

## 🔑 Environment Variables

### Server
| Variable | Description |
|---|---|
| `PORT` | Server port (default 8000) |
| `NODE_ENV` | `development` or `production` |
| `MONGODB_URL` | MongoDB Atlas connection string |
| `JWT_SECRET` | Secret for signing JWT tokens |
| `OPENROUTER_API_KEY` | OpenRouter API key for AI |
| `RAZORPAY_KEY_ID` | Razorpay key ID |
| `RAZORPAY_KEY_SECRET` | Razorpay key secret |
| `CLIENT_URL` | Frontend URL (for CORS) |
| `SERVER_URL` | Backend URL (for asset links) |

### Client
| Variable | Description |
|---|---|
| `VITE_SERVER_URL` | Backend API base URL |
| `VITE_FIREBASE_APIKEY` | Firebase API key |
| `VITE_RAZORPAY_KEY_ID` | Razorpay key ID (frontend) |

---

## 📄 License

MIT © 2026 Vikash Kumar
