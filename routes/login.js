var express = require('express');
var router = express.Router();
var User = require('../model/user_schema.js');
var bcrypt = require('bcrypt');

router.get('/', function(req, res) {
    res.render('login', {loginHidden: false, signupHidden: true, pageTitle: 'Login/Signup',
        loginUsernamePlaceholder: null, loginPasswordPlaceholder: null,
        signupUsernamePlaceholder: null, signupPasswordPlaceholder: null,
        loginErrorMessage: "", signupErrorMessage: ""});
})

router.post('/signup', async function(req, res) {
    let username = req.body.signupUser;
    let password = req.body.signupPass;
    let foundUsername = await User.findOne({username: username});
    if (!foundUsername) {
        let created = await User.create({
            username: username,
            password: await bcrypt.hash(password, await bcrypt.genSalt(5))
        });
        req.session.regenerate(() => {
            req.session.userId = created._id.toString();
            res.redirect('/works/your-works');
        })
    } else {
        res.render('login', {loginHidden: true, signupHidden: false, pageTitle: 'Login/Signup',
            loginUsernamePlaceholder: username, loginPasswordPlaceholder: password,
            signupUsernamePlaceholder: username, signupPasswordPlaceholder: password,
            loginErrorMessage: "", signupErrorMessage: "Username is already in use"});
    }
})

router.post('/findUser', async function(req, res) {
    let username = req.body.loginUser;
    const user = await User.findOne({username: username});
    let password = req.body.loginPass;
    if (user && (await bcrypt.compare(password, user.password))) {
        req.session.regenerate(() => {
            req.session.userId = user._id.toString();
            res.redirect('/works/your-works');
        })
    } else {
        res.render('login', {loginHidden: false, signupHidden: true, pageTitle: 'Login/Signup',
            loginUsernamePlaceholder: username, loginPasswordPlaceholder: password,
            signupUsernamePlaceholder: username, signupPasswordPlaceholder: password,
            loginErrorMessage: "Credentials not found", signupErrorMessage: ""});
    }
})

module.exports = router;