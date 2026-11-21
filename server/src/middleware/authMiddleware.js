import jwt from 'jsonwebtoken'

const protect = (req, res, next) => {
    try{
        const authHeader  = req.headers.authorization

        if(!authHeader || !authHeader.startsWith("Bearer ")){
            return res.status(401).json({
                message: "Not Authorized. Token Missing"
            })
        }

        const token = authHeader.split(" ")[1]

        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        )

        req.user = {
            id: decoded.id
        }

        console.log("Authenticated User: ", req.user);

        next()
    }catch(error){
        console.error("Authentication Error:", error.message);

        return res.status(401).json({
            message: "Invalid or Expired Token"
        })
    }
}

export default protect