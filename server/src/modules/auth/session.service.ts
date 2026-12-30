import crypto from "crypto";
import pool from "../../config/database";

export const hashRefreshToken = (token: string): string => {
    return crypto
        .createHash("sha256")
        .update(token)
        .digest("hex");
};


export const createSession = async (
    userId: number,
    refreshToken: string
) => {
    const refreshTokenHash = hashRefreshToken(refreshToken);

    const result = await pool.query(
        `INSERT INTO user_sessions
         (user_id, refresh_token_hash, expires_at)
         VALUES ($1, $2, NOW() + INTERVAL '7 days')
         RETURNING id, user_id, expires_at`,
        [userId, refreshTokenHash]
    );

    return result.rows[0];
};

export const getActiveSession = async (refreshToken: string) => {
    const refreshTokenHash = hashRefreshToken(refreshToken);

    const result = await pool.query(
        `SELECT id, user_id, expires_at
         FROM user_sessions
         WHERE refresh_token_hash = $1
         AND revoked_at IS NULL
         AND expires_at > NOW()`,
        [refreshTokenHash]
    );

    return result.rows[0] || null;
};

export const rotateSession = async (
    oldRefreshToken: string,
    newRefreshToken: string
) => {
    const oldTokenHash = hashRefreshToken(oldRefreshToken);
    const newTokenHash = hashRefreshToken(newRefreshToken);

    const result = await pool.query(
        `UPDATE user_sessions
         SET refresh_token_hash = $1,
             expires_at = NOW() + INTERVAL '7 days'
         WHERE refresh_token_hash = $2
         AND revoked_at IS NULL
         AND expires_at > NOW()
         RETURNING id, user_id`,
        [newTokenHash, oldTokenHash]
    );

    return result.rows[0] || null;
};

export const revokeSession = async (refreshToken: string) => {
    const refreshTokenHash = hashRefreshToken(refreshToken);

    await pool.query(
        `UPDATE user_sessions
         SET revoked_at = NOW()
         WHERE refresh_token_hash = $1
         AND revoked_at IS NULL`,
        [refreshTokenHash]
    );
};
