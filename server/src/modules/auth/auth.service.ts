import pool from "../../config/database";
import bcrypt from "bcrypt";
import {generateAccessToken,generateRefreshToken} from "./token.service";
import { createSession } from "./session.service";

interface RegisterUser{
    name:string;
    email:string;
    password:string;
}

interface LoginUser{
    email:string;
    password:string;
}

const registerUser=async(user:RegisterUser)=>{
    const {name,email,password}=user;
    const existingUser= await pool.query("SELECT * FROM users Where email=$1",[email]);
    const hashedPassword=await bcrypt.hash(password,10);
    if(existingUser.rows.length>0){
        throw new Error("User with this email already exists");
    }
    const result=await pool.query("Insert into users(name,email,password_hash) values($1,$2,$3) RETURNING id,name,email ",[name,email,hashedPassword]);

    return result.rows[0];
}

const LoginUser=async(user:LoginUser)=>{
    const {email,password}=user;
    const existingUser= await pool.query("SELECT * FROM users Where email=$1",[email]);
    if(existingUser.rows.length===0){
        throw new Error("User with this email does not exist");
    }
    const userRecord=existingUser.rows[0];
    const isPasswordValid=await bcrypt.compare(password,userRecord.password_hash);
    if(!isPasswordValid){
        throw new Error("Invalid password");
    }
   const refreshToken = generateRefreshToken(
    Number(userRecord.id)
);

const session = await createSession(
    Number(userRecord.id),
    refreshToken
);

const accessToken = generateAccessToken(
    Number(userRecord.id),
    Number(session.id)
);
    return {accessToken,refreshToken};
}
export {registerUser,LoginUser};