const { Router } = require('express');
const router = Router();

const MessagesController = require('../controllers/MessagesController');
const { verifyToken } = require('../middleware/VerifyToken');
const { verificationReadMessage } = require('../middleware/VerificationReadMessage');

router.get('/all', verificationReadMessage, MessagesController.getAllMessages);
router.post('/create', verifyToken, MessagesController.createMessage);
router.delete('/delete', verifyToken, MessagesController.deleteMessage);

module.exports = router;