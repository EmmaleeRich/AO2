var express = require('express');
var router = express.Router();
var Work = require('../model/work_schema.js');
var User = require('../model/user_schema.js');

router.get('/:id', async function (req, res, next) {
    try {
        let username = ""
        const work = await Work.findById(
            req.params.id,
            'title chapters -_id authorId'
        ).lean();
        console.log(work.authorId);
        const user = await User.findById(work.authorId, 'username').lean();
        if (!user || work.anonymous) {
            username = "Anonymous";
        } else {
            username = user.username;
        }
        const chapter_array = work.chapters;

        res.render('work', {
            pageTitle: work.title,
            story_name: work.title,
            author: username,
            text_array: chapter_array
        });
    } catch (err) {
        next(err);
    }
});

module.exports = router;