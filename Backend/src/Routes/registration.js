import express from "express"
import pool from "../database/db.js"
import bcrypt from 'bcrypt'
import 'dotenv/config'

const registration = express.Router();

const emailregex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;  

registration.post("/", async(req,res)=>{
    let {username,email,password} = req.body ?? {}
    
    if (typeof username !== "string" || typeof email !== "string" || typeof password !== "string" || !username.trim() || !email.trim() || !password) {
        return res.status(400).json({error: "Hiányzó adatok!"})
    }

    if (password.length < 8) {
        return res.status(400).json({ error: "A jelszó legalább 8 karakter legyen!" });
    }

    if (!emailregex.test(email.trim())) {
        return res.status(400).json({ error: "Hibás email cím!" });
    }

    if (username.trim().length > 50 || email.trim().length > 255) {
        return res.status(400).json({error: "Túl hosszú felhasználónév vagy email!"});
    }

    try {
        let passwordHash = await bcrypt.hash(password,10)    
        const sql = "INSERT INTO `users` (username, email, password_hash) VALUES (?,?,?)"
        await pool.execute(sql, [username.trim(),email.trim(),passwordHash])

    } catch (error) {
        if (error.code === "ER_DUP_ENTRY") {
            return res.status(409).json({ error: "A felhasználónév vagy email már foglalt!" });
        }

        console.log(error)
        return res.status(500).json({succes: false, error: "Hiba az adatok betöltése közben!"})
    }
    return res.status(201).json({success: true, message: "Sikeres regisztráció!"});
})

export default registration;