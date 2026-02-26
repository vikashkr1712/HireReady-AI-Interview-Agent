import express from "express"
import isAuth from "../middlewares/isAuth.js"
import { getCurrentUser, updateProfile } from "../controllers/user.controller.js"
import { upload } from "../middlewares/multer.js"

const userRouter = express.Router()

userRouter.get("/current-user", isAuth, getCurrentUser)
userRouter.patch("/update-profile", isAuth, upload.single('photo'), updateProfile)

export default userRouter