const pool = require('./pool');
const CustomError = require('../CustomError');

async function getAllMessages() {
    const ans = await pool.query(
        `select msg.id as id,content,created_at,u.fname as user_fname,u.lname as user_lname,u.email as user_email,u.role as user_role
         from messages msg
         join users u on user_id = u.id
         order by created_at desc`);
    return ans.rows;
}
async function addMessage({ content, user_id }) {
    const ans = await pool.query(`insert into messages (content,user_id) values ($1,$2) returning id,content,created_at`, [content, user_id]);
    console.log(ans);
    return ans.rows[0];
}
async function deleteMessageById(message_id) {
    const ans = await pool.query(`delete from messages where id = $1`, [message_id]);
    return ans.rows;
}
async function getMessagesByUser(user_id) {
    const ans = await pool.query(`select * from messages where user_id = $1 order by created_at desc`, [user_id]);
    return ans.rows;
}

module.exports = {
    getAllMessages,
    addMessage,
    deleteMessageById,
    getMessagesByUser
};