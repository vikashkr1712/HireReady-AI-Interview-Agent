import express from "express"
import dotenv from "dotenv"
import connectDb from "./config/connectDb.js"
import cookieParser from "cookie-parser"
dotenv.config()
import cors from "cors"
import authRouter from "./routes/auth.route.js"
import userRouter from "./routes/user.route.js"
import interviewRouter from "./routes/interview.route.js"
import paymentRouter from "./routes/payment.route.js"
import executeRouter from "./routes/execute.route.js"

const app = express()

// Allow the deployed Vercel URL and local dev; split by comma for multiple origins
const allowedOrigins = (
    process.env.CLIENT_URL
        ? process.env.CLIENT_URL.split(",").map(o => o.trim())
        : []
).concat(["http://localhost:5173", "http://localhost:3000"]);

const corsOptions = {
    origin: (origin, callback) => {
        // Allow requests with no origin (mobile apps, curl, Postman)
        if (!origin) return callback(null, true);
        if (allowedOrigins.includes(origin)) return callback(null, true);
        return callback(new Error(`CORS: origin ${origin} not allowed`));
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"]
};

app.use(cors(corsOptions))

// Explicitly handle CORS preflight for all routes (required for multipart/file uploads)
// Must use the same corsOptions so credentials & origin are validated on preflight too
app.options("*", cors(corsOptions))

app.use(express.json())
app.use(cookieParser())
app.use(express.static('public'))

app.use("/api/auth" , authRouter)
app.use("/api/user", userRouter)
app.use("/api/interview" , interviewRouter)
app.use("/api/payment" , paymentRouter)
app.use("/api/execute" , executeRouter)

const PORT = process.env.PORT || 6000
app.listen(PORT , ()=>{
    console.log(`Server running on port ${PORT}`)
    connectDb()
})
