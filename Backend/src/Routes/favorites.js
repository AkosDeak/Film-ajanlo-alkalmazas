import express from "express";
import pool from "../database/db.js";
import auth from "../middleware/auth.js";

const favorites = express.Router();

favorites.get("/", auth, async (req,res)=>{

    try {
        let sql="SELECT movies.* FROM user_liked_movie LEFT JOIN movies ON user_liked_movie.movie_id = movies.id WHERE user_liked_movie.user_id = ?;";
        let [result] = await pool.query(sql, [req.user.id]);

        return res.status(200).json({
            felhasznalo: req.user.username,
            darab: result.length,
            kedvencek: result
        });

    } catch (error) {
        console.log(error)
        res.status(500).json({succes: false, error:"Hiba a szervernél!"})
    }
});

favorites.post("/", auth, async (req,res)=>{
    const { movie_id }= req.body ?? {}

    try {
        let sql ="INSERT INTO user_liked_movie (user_id, movie_id) VALUES (?,?);";
        await pool.query(sql,[req.user.id, movie_id])

        return res.status(201).json({ message:"Hozzáadva a kedvencekhez!"});
    } catch (error) {
        if (error.code === "ER_DUP_ENTRY") {
            return res.status(409).json({ error: "Már a kedvencek között van!" });
        }

        console.log(error)
        return res.status(500).json({succes: false, error:"Hiba a szervernél!"})
    }
});

favorites.delete("/:movieId", auth, async (req,res)=>{
    try {
        let sql ="DELETE FROM user_liked_movie WHERE user_id = ? AND movie_id = ?;";
        let [eredmeny]= await pool.query(sql,[req.user.id, req.params.movieId])

        if (eredmeny.affectedRows===0) {
            return res.status(404).json({error:"Nem található a kedvencek között"})
        }
        return res.status(200).json({message:"Törölve"})
    } catch (error) {
        console.log(error)
        return res.status(500).json({error:"Hiba a szervernél!"})
    }
})



export default favorites;