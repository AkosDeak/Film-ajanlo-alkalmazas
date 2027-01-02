import jwt from "jsonwebtoken"

function auth(req,res, next) {
    const autHeader=req.headers.authorization;

    if (!autHeader) {
        return res.status(401).json({error: "Hiányzó hitelesítési adatok"})
    }
    const [type, token ]=autHeader.split(" ")

    if (type!== "Bearer" || !token) {
        return res.status(401).json({error:"Hibás formátum!"})
    }

    try {
        const decoded = jwt.verify(token,process.env.JWT_SECRET);

        req.user={
            id: Number(decoded.sub),
            username: decoded.username
        }
        next();
    } catch (error) {
        return res.status(401).json({error: "Érvénytelen vagy lejárt token"})
    }
}

export default auth;