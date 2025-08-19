const pool = require('./pool');
const CustomError = require('../CustomError');


async function getAllUsers() {
    const ans = await pool.query(`select id,fname,lname,email from users order by id`);
    if (ans.rowCount === 0) return null;
    return ans.rows;
}
async function getUserById(user_id, withoutPass = false) {
    const field = withoutPass
        ? 'id,fname,lname,email,role'
        : '*'
    const ans = await pool.query(`select ${field} from users where id = $1`, [user_id]);
    if (ans.rowCount === 0) return null;
    return ans.rows[0];
}
async function getUserByEmail(user_email) {
    const ans = await pool.query(`select * from users where email = $1`, [user_email]);
    if (ans.rowCount === 0) return null;
    return ans.rows[0];
}
async function addUser({ fname, lname, email, password_hash, role = 'user' }) {
    try {
        const ans = await pool.query(`insert into users (fname,lname,email,password_hash,role)
                                            values ($1,$2,$3,$4,$5)
                                             RETURNING id,fname,lname,email,role`, [fname, lname, email, password_hash, role]);
        if (ans.rowCount === 0) return null;
        return ans.rows[0];
    } catch (err) {
        if (err) throw new CustomError("Email already exists", 409);
    }
}

async function deleteUserById(user_id) {
    const ans = await pool.query(`delete from users where id = $1 returning id, fname, lname, email, role;`, [user_id]);
    if (ans.rowCount === 0) return null;
    return ans.rows[0];
}
async function changeUserRole(user_id, role) {
    const ans = await pool.query(`update users set role = $1 where id = $2`, [role, user_id]);
    if (ans.rowCount === 0) return null;
    return ans.rows[0];
}
async function deleteUserByEmail(user_email) {
    const ans = await pool.query(`delete from users where email = $1 returning id, fname, lname, email, role;`, [user_email]);
    if (ans.rowCount === 0) return null;
    return ans.rows[0];
}

async function addRefreshToken({ user_id, hashed_refresh_token, token_uuid, expires_at }) {
    const query =
        `insert into refresh_tokens
    (user_id,token_uuid,hashed_refresh_token,expires_at) 
    values($1,$2,$3,$4)`;
    const ans = await pool.query(query, [user_id, token_uuid, hashed_refresh_token, expires_at]);
    if (ans.rowCount === 0) return null;
    return ans.rows[0];
}
async function getHashedRefreshToken(token_uuid) {
    const ans = await pool.query(`select hashed_refresh_token,user_id,expires_at from refresh_tokens where token_uuid = $1`, [token_uuid]);
    if (ans.rowCount === 0) return null;
    return ans.rows[0];
}
async function getUserIdByToken(token_uuid) {
    const ans = await pool.query(`select user_id from refresh_tokens where token_uuid = $1`, [token_uuid]);
    if (ans.rowCount === 0) return null;
    return ans.rows[0];
}
async function deleteRefreshToken(token_uuid) {
    const ans = await pool.query(`delete from refresh_tokens where token_uuid = $1`, [token_uuid]);
    if (ans.rowCount === 0) return null;
    return ans.rows[0];
}
async function deleteUserToken(user_id) {
    const ans = await pool.query(`delete from refresh_tokens where user_id = $1`, [user_id]);
    if (ans.rowCount === 0) return null;
    return ans.rows[0];
}
module.exports = {
    getAllUsers,
    getUserById,
    getUserByEmail,
    addUser,
    deleteUserById,
    deleteUserByEmail,
    addRefreshToken,
    getHashedRefreshToken,
    deleteRefreshToken,
    getUserIdByToken,
    changeUserRole,
    deleteUserToken
};