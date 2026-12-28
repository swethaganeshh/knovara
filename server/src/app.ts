import express from 'express';
import cors from 'cors';
const app=express();
app.use(cors({
    'origin':"http://localhost:5173",
}));
app.use(express.json());
app.get('/',(req,res)=>{
    res.status(200).json({
        message:"Welcome to Knovara"
    })
});

export default app;