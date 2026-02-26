import genToken from "../config/token.js"
import User from "../models/user.model.js"

// Detect production: trust NODE_ENV=production OR when CLIENT_URL is an https address
// This prevents silent cookie failures when NODE_ENV is not explicitly set on the host
const isProduction = () =>
    process.env.NODE_ENV === "production" ||
    (process.env.CLIENT_URL && process.env.CLIENT_URL.startsWith("https"));

const cookieOptions = () => ({
    httpOnly: true,
    secure: isProduction(),
    sameSite: isProduction() ? "none" : "lax",
    maxAge: 7 * 24 * 60 * 60 * 1000
});

export const googleAuth = async (req,res) => {
    try {
        const {name , email , photo} = req.body
        let user = await User.findOne({email})
        if(!user){
            user = await User.create({
                name , 
                email,
                photo: photo || ""
            })
        } else if(photo && !user.photo) {
            user.photo = photo;
            await user.save();
        }
        let token = await genToken(user._id)
        res.cookie("token" , token , cookieOptions())

        return res.status(200).json(user)

    } catch (error) {
        return res.status(500).json({message:`Google auth error ${error}`})
    }
    
}

export const logOut = async (req,res) => {
    try {
        // Must pass the same attributes used when setting the cookie, otherwise
        // the browser ignores the clear instruction in cross-origin setups
        res.clearCookie("token", cookieOptions())
        return res.status(200).json({message:"LogOut Successfully"})
    } catch (error) {
         return res.status(500).json({message:`Logout error ${error}`})
    }
    
}