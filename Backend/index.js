import express from "express"
import 'dotenv/config';
import login from "./src/Routes/login.js"
import registration from "./src/Routes/registration.js"
import favorites from "./src/Routes/favorites.js";

const app = express();
app.use(express.json());

app.use("/api/registration",registration)
app.use("/api/login", login)
app.use("/api/favorites", favorites)

const PORT = Number(process.env.APP_PORT) ?? 3000

app.listen(PORT, ()=>{
    console.log("http://localhost:3000")
})