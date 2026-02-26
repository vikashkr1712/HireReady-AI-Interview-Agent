import User from "../models/user.model.js"


export const getCurrentUser = async (req,res) => {
    try {
        const userId = req.userId
        const user = await User.findById(userId)
        if(!user) {
            return res.status(404).json({message:"user does not found"})
        }
        return res.status(200).json(user)
    } catch (error) {
         return res.status(500).json({message:`failed to get currentUser ${error}`})
    }
}

export const updateProfile = async (req, res) => {
    try {
        const user = await User.findById(req.userId)
        if (!user) return res.status(404).json({ message: 'User not found' })

        if (req.body.name && req.body.name.trim()) {
            user.name = req.body.name.trim()
        }
        if (req.file) {
            user.photo = `${process.env.SERVER_URL || "http://localhost:8000"}/${req.file.filename}`
        }
        await user.save()
        return res.status(200).json(user)
    } catch (error) {
        return res.status(500).json({ message: `Failed to update profile: ${error}` })
    }
}