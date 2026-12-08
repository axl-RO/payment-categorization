import jwt from 'jsonwebtoken'

const protect = (req, res, next) => {
    try{
        const token = req.cookies.token

        if(!token){
            return res.status(401).JSON({
                success: false,
                message: "Not authorized. Token missing"
            })
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET)

        req.user = {
            id: decoded.id
        }

        next()
    }catch(error){
        console.error("Authentication Error:", error.message);

        return res.status(401).json({
            message: "Invalid or Expired Token"
        })
    }
}

export default protect