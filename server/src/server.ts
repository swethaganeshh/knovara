import "dotenv/config";
import app from "./app";
import pool from "./config/database";

const PORT=process.env.PORT || 3000;

const startServer=async()=>{
    try{
        await pool.query("SELECT NOW()");
        console.log("Database connected successfully");
        app.listen(PORT,()=>{
            console.log(`Server is running on port ${PORT}`);
        });

    }
    catch(err){
        console.error("Error starting server:", err);
    }
};

startServer();