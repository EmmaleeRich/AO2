var express = require('express');
var router = express.Router();
var Work = require('../model/work_schema.js');

function requireLogin(req, res, next) {
    if (!req.session.userId) return res.redirect('/login');
    next();
}

const blankWork = {id: null, title: "", anonymous: true, fandomTags : "", relationshipTags: "", generalTags : "", summary: "", chapters: [{title: "", text: ""}]}

/* GET users listing. */
router.get('/', requireLogin, function(req, res, next) {
    res.redirect('publish/new');
});

router.get('/new', (req, res) => {
    res.render('publish',{ pageTitle: "Publish", work: blankWork});
});

router.post('/add-chapter', (req, res) => {
    let work = req.body;
    work.chapters.push({title: "", text: ""});
    console.log(work)
    res.render('publish', {work, pageTitle: "publish"});
});

router.post('/remove-chapter', (req, res) => {
    let work = req.body;
    if (work.chapters && work.chapters.length > 1) work.chapters.pop();
    console.log(work)
    res.render('publish', {work, pageTitle: "Publish"});
});

router.post('/new', async (req, res) => {
    let work = req.body;
    let created = await Work.create({
        title: work.title,
        fandomTags: [],
        relationshipTags: [],
        generalTags: [],
        authorId: work.authorId,
        published: new Date(),
        lastEdited: new Date(),
        chapters: work.chapters,
        summary: work.summary,
        likes: 0,
        comments: [],
        anonymous: work.anonymous === "true" ?? false,
        userLikes: []
    })
    res.redirect(`/work/${created.id}`);
})



module.exports = router;