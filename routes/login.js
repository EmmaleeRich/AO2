var express = require('express');
var router = express.Router();
var User = require('../model/user_schema.js');

router.get('/', function(req, res) {
    res.render('login', {user: req.user, pageTitle: 'Login/Signup'});
})

module.exports = router;