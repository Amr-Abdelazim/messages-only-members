const { body } = require('express-validator');
const CustomError = require('../CustomError');

module.exports.userValidations = [
    body('fname')
        .trim()
        .notEmpty()
        .withMessage("First name required")
        .isLength({ max: 50 })
        .withMessage("First name must be at most 50 characters"),
    body('lname')
        .trim()
        .notEmpty()
        .withMessage("Last name required")
        .isLength({ max: 50 })
        .withMessage("Last name must be at most 50 characters"),
    body('email')
        .trim()
        .normalizeEmail()
        .isEmail()
        .withMessage("Invalid email format")
        .isLength({ max: 50 })
        .withMessage("Email must be at most 50 characters"),
    body('password')
        .isLength({ min: 8 })
        .withMessage("password length must be at least 8")
        .custom((value, { req }) => {
            console.log(value, req.body.re_password);
            if (value && value !== req.body.re_password)
                throw new CustomError("passwords not match", 400);
            return true;
        })
]