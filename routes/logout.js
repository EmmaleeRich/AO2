var express = require('express');
var router = express.Router();

router.get('/', (req, res) => {
    req.session.destroy(() => {
        res.clearCookie('connect.sid');
        res.render('login', {loginHidden: false, signupHidden: true, pageTitle: 'Login/Signup',
            loginUsernamePlaceholder: null, loginPasswordPlaceholder: null,
            signupUsernamePlaceholder: null, signupPasswordPlaceholder: null,
            loginErrorMessage: "", signupErrorMessage: ""});
    })
})

module.exports = router;