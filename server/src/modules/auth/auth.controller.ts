
import { Request, Response } from "express";
import { registerUser,LoginUser} from "./auth.service";
import { RegisterSchema , LoginSchema } from "./auth.validation";
import { generateAccessToken, verifyRefreshToken ,generateRefreshToken } from "./token.service";
import { getActiveSession , rotateSession , revokeSession} from "./session.service";



export const registerController = async (
    req: Request,
    res: Response
) => {
    try {
        const validationResult = RegisterSchema.safeParse(req.body);
            if (!validationResult.success) {
            return res.status(400).json({
                message: "Invalid input data",
                errors: validationResult.error.flatten()
            });
        }

        const user = await registerUser(validationResult.data);

        return res.status(201).json({
            message: "User registered successfully",
            data: user
        });

    } catch (error) {
        if (
            error instanceof Error &&
            error.message === "User with this email already exists"
        ) {
            return res.status(409).json({
                message: error.message
            });
        }

        console.error(error);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
};

export const loginController = async (
    req:Request,
    res:Response
)=>{
    try{
       const validationResult=LoginSchema.safeParse(req.body);
       if(!validationResult.success){
        return res.status(400).json({
            message:"Invalid input data",
            errors:validationResult.error.flatten()
        });
       }
       const result = await LoginUser(validationResult.data);
       
       // Store refresh token in an HTTP-only cookie 
       res.cookie("refreshToken", result.refreshToken, {
         httpOnly: true,
         secure: false,
         sameSite: "lax",
         maxAge: 7 * 24 * 60 * 60 * 1000,
         path: "/api/auth"
        });

       return res.status(200).json({
         message: "Login successful",
         data: {
            user: result.user,
            accessToken: result.accessToken
         }
        });
      

    }
    catch(error){
        if (
            error instanceof Error &&
            error.message === "User with this email does not exist"
        ) {
            return res.status(404).json({
                message: error.message
            });
        }
        if (
            error instanceof Error &&
            error.message === "Invalid password"
        ) {
            return res.status(401).json({
                message: error.message
            });
        }
        console.error(error);
        return res.status(500).json({
            message: "Internal server error"
        });
    }
};

export const refreshController = async (
    req: Request,
    res: Response
) => {
    console.log("REFRESH CONTROLLER HIT");
    try {
        const refreshToken = req.cookies.refreshToken;
       
        console.log("Cookie exists:", !!refreshToken);

        if (!refreshToken) {
            return res.status(401).json({
                message: "Refresh token not found"
            });
        }

        // Step 1: Verify JWT
        const decoded = verifyRefreshToken(refreshToken);
        console.log("JWT verified successfully:", decoded);

        if (
            typeof decoded !== "object" ||
            decoded === null ||
            !("userId" in decoded) ||
            !/^\d+$/.test(String(decoded.userId))
        ) {
            return res.status(401).json({
                message: "Invalid refresh token"
            });
        }

        // Step 2: Check active session
        const session = await getActiveSession(refreshToken);
        console.log("Active session:", session);

        if (!session) {
            return res.status(401).json({
                message: "Session expired or revoked"
            });
        }
          const userId = Number(decoded.userId);
        
        // Step 3: Verify user ID
        if (Number(session.user_id) !== userId) {
            return res.status(401).json({
                message: "Invalid refresh token"
            });
        }

        // Step 4: Generate new tokens
       
        const newAccessToken = generateAccessToken(userId);
        const newRefreshToken = generateRefreshToken(userId);

        // Step 5: Rotate refresh token in database
        const rotatedSession = await rotateSession(
            refreshToken,
            newRefreshToken
        );

        if (!rotatedSession) {
            return res.status(401).json({
                message: "Refresh token is no longer valid"
            });
        }

        // Step 6: Send new refresh token cookie
        res.cookie("refreshToken", newRefreshToken, {
            httpOnly: true,
            secure: false,
            sameSite: "lax",
            maxAge: 7 * 24 * 60 * 60 * 1000,
            path: "/api/auth"
        });

        // Step 7: Return new access token
        return res.status(200).json({
            message: "Token refreshed successfully",
            accessToken: newAccessToken
        });

    } catch (error) {
        console.error("Refresh token error:", error);

        return res.status(401).json({
            message: "Invalid or expired refresh token"
        });
    }
};


export const logoutController = async (
    req: Request,
    res: Response
) => {
    try {
        const refreshToken = req.cookies.refreshToken;

        if (refreshToken) {
            await revokeSession(refreshToken);
        }

        res.clearCookie("refreshToken", {
            httpOnly: true,
            secure: false,
            sameSite: "lax",
            path: "/api/auth"
        });

        return res.status(200).json({
            message: "Logged out successfully"
        });

    } catch (error) {
        console.error("Logout error:", error);

        return res.status(500).json({
            message: "Logout failed"
        });
    }
};



