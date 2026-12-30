import express from 'express';
import cors from 'cors';
import authRoutes from './modules/auth/auth.routes';
import cookieParser from 'cookie-parser';
import { authenticateUser } from "./middleware/auth.middleware";
const app=express();
app.use(cookieParser());
app.use(cors({
    'origin':"http://localhost:5173",
}));
app.use(express.json());
app.use('/api/auth',authRoutes);
app.get('/',(req,res)=>{
    res.status(200).json({
        message:"Welcome to Knovara"
    })
});
app.get(
    "/api/protected",
    authenticateUser,
    (req, res) => {
        return res.status(200).json({
            message: "You have accessed a protected route",
            user: (req as any).user
        });
    }
);

export default app;