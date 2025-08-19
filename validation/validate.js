const { validationResult } = require("express-validator");
const CustomError = require("../CustomError");


function validate(validations) {

    return async (req, res, next) => {
        await Promise.all(validations.map(val => val.run(req)));
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            const errorMessages = errors.array().map(err => err.msg);
            return next(new CustomError(errorMessages, 400));
        }
        next();
    }
}

module.exports = validate;