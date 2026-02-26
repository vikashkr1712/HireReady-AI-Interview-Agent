import express from "express";
import { executeCode } from "../controllers/execute.controller.js";

const router = express.Router();

// POST /api/execute  →  run code and return { stdout, stderr, compile_error }
router.post('/', executeCode);

export default router;
