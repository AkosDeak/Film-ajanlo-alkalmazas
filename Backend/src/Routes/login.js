import express from "express";
import pool from "../database/db.js"
import bcrypt from "bcrypt"
import jwt from "jsonwebtoken"
import { rateLimit } from "express-rate-limit"
import "dotenv/config"

const login = express.Router();

const limiter = rateLimit({
    windowMs: 15*60*1000,
    max:10,
    message:"Túl sokszor próbálkoztál próbáld újra később!"
});

login.post("/", limiter, async(req,res)=>{
    const { username, password } = req.body  ?? {};

    if (typeof username !== "string" || typeof password !== "string" || !username || !password) {
        return res.status(400).json({error:"Hiányzó vagy hibás adatok!"})
    }

    try {
        let select = "SELECT * FROM `users` WHERE username = ?;"
        const [users] = await pool.query(select,[username.trim()])

        if (users === undefined || users.length===0) {
            return res.status(401).json({message:"Nem megfelelő felhasználónév vagy jelszó!"})
        }
        const user = users[0]

        const passwordMatch = await bcrypt.compare(password,user.password_hash.toString());
    
        if (!passwordMatch) {
            return res.status(401).json({message:"Nem megfelelő felhasználónév vagy jelszó!"})
        }
        
        if (passwordMatch) {
            const token = jwt.sign({
                "user_id":user.id,
                "username":user.username            
            },
            process.env.JWT_SECRET,
            {
                subject: String(user.id),
                algorithm: "HS256",
                expiresIn: "1h"    
            }
        )

        return res.status(200).json({message:"Sikeres bejelentkezés!",token})
        }
    
    } catch (error) {
        console.log(error)
        return res.status(500).json({success: false, error: "Hiba a szervernél!"})
    }

});

export default login;