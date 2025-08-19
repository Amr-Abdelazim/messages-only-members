const { Router } = require('express');
const router = Router();
const validate = require('../validation/validate');
const { userValidations } = require('../validation/UserValidations');

const AuthController = require('../controllers/AuthController');

router.post('/signup', validate(userValidations), AuthController.handleSignup);
router.post('/login', AuthController.handleLogin);
router.post('/refresh', AuthController.handleRefresh);
router.post('/logout', AuthController.handleLogout);

module.exports = router;