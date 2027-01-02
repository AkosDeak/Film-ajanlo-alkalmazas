import mysql from "mysql2/promise"
import "dotenv/config"
const dbconfig={
    host: process.env.DB_HOST ?? "localhost",
    user: process.env.DB_USER ?? "root",
    password: process.env.DB_PASSWORD ?? "",
    database: process.env.DB_NAME ?? "film_ajanlo",
    port: Number(process.env.DB_PORT) ?? 3307,
    dateStrings: true
}

const pool = mysql.createPool(dbconfig);

export default pool;