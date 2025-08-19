const MessagesDB = require('../models/MessagesDB');
async function getAllMessages(req, res, next) {
    const messages = await MessagesDB.getAllMessages();
    if (!req.user || req.user.role == 'user')
        return res.json(messages.map(msg => {
            return {
                id: msg.id,
                content: msg.content
            }
        }));
    return res.json(messages);
}
async function createMessage(req, res, next) {

    if (req.user.role === 'user') {
        return res.status(401).json("Only members or admins can create messages");
    }
    const ans = await MessagesDB.addMessage({ content: req.body.content, user_id: req.user.id });
    return res.json({ message_id: ans.id, content: ans.content, created_at: ans.created_at });
}
async function deleteMessage(req, res, next) {
    if (req.user.role !== 'admin') {
        return res.status(401).json("Only admins can delete messages");
    }
    await MessagesDB.deleteMessageById(req.body.message_id);
    return res.json({ "message": `message deleted successfully` });
}
module.exports = {
    getAllMessages,
    createMessage,
    deleteMessage
}