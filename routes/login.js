var express = require('express');
var router = express.Router();
var User = require('../model/user_schema.js');

router.get('/', function(req, res) {
    res.render('login', {loginHidden: false, signupHidden: true, pageTitle: 'Login/Signup'});
})

router.post('/signup', function(req, res) {
    res.render('login', {pageTitle: 'Signup'});
})

module.exports = router;