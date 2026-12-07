var express = require('express');
var router = express.Router();
var Work = require('../model/work_schema.js');

const blankWork = {id: null, title: "", anonymous: false, fandomTags : "", relationshipTags: "", generalTags : "", summary: "", chapters: [{title: "", text: ""}]}

function requireLogin(req, res, next) {
    if (!req.session.userId) return res.status(401).redirect('/login');
    next();
}

/* GET users listing. */
router.get('/', requireLogin, function(req, res, next) {
    res.redirect('publish/new');
});

router.get('/new', requireLogin, (req, res) => {
    res.render('publish',{ pageTitle: "Publish", work: blankWork, errors: []});
});

router.get('/:id', requireLogin, async (req, res) => {
    const work = await getWork(req.params.id);
    if (req.session.userId !== work.authorId) return res.status(403).redirect('/login');
    if (!work) res.status(404).redirect('publish/new');
    res.render('publish',{ pageTitle: "Publish", work, errors: []});
});

router.get('/delete/:id', requireLogin, async (req ,res) => {
    const work = await Work.findById(req.params.id)
    if (req.session.userId !== work.authorId) return res.status(403).redirect('/login');
    res.render('delete', {id : work.id, workName: work.title, pageTitle: "Delete"});
})

router.post('/delete/:id', requireLogin, async (req ,res) => {
    const work = await Work.findById(req.params.id)
    if (req.session.userId !== work.authorId) return res.status(403).redirect('/login');
    await Work.findByIdAndDelete(req.params.id);
    res.status(204).redirect("/works/your-works");
})


router.post('/add-chapter', requireLogin, (req, res) => {
    let work = req.body;
    work.chapters.push({title: "", text: ""});
    res.render('publish', {work, pageTitle: "publish", errors: []});
});

router.post('/remove-chapter', requireLogin, (req, res) => {
    let work = req.body;
    if (work.chapters && work.chapters.length > 1) work.chapters.pop();
    res.render('publish', {work, pageTitle: "Publish", errors: []});
});

router.post('/new', requireLogin, async (req, res) => {
    let result = validateWork(req.body);
    if (result.errors){
        return res.status(400).render('publish', {errors: result.errors, work: req.body, pageTitle: "Publish"});
    }
    let work = result.work;
    let created = await Work.create({
        title: work.title,
        fandomTags: work.fandomTags,
        relationshipTags: work.relationshipTags,
        generalTags: work.generalTags,
        authorId: req.session.userId,
        published: new Date(),
        lastEdited: new Date(),
        chapters: work.chapters,
        summary: work.summary ?? " ",
        likes: 0,
        comments: [],
        anonymous: work.anonymous === "true" ?? false,
        userLikes: []
    })
    res.status(201).redirect(`/work/${created.id}`);
});

router.post('/:id', requireLogin, async (req, res) => {
    let result = validateWork(req.body);
    if (result.errors){
        return res.status(400).render('publish', {errors: result.errors, work: req.body, pageTitle: "Publish"});
    }
    let work = result.work;
    if (req.session.userId !== req.params.authorId) return res.status(403).redirect('/login');
    let created = await Work.findByIdAndUpdate(req.params.id, {
        title: work.title,
        fandomTags: work.fandomTags,
        relationshipTags: work.relationshipTags,
        generalTags: work.generalTags,
        lastEdited: new Date(),
        chapters: work.chapters,
        summary: work.summary ?? "",
        anonymous: work.anonymous === "true" ?? false,
    })
    if (!created) res.status(400).render('publish', {work: req.body, pageTitle: "Publish", errors : [{main : "Could not find work with that id."}]});
    res.status(201).redirect(`/work/${created.id}`);
});

const parseTags = (csv) => {
    if (isBlankOrNull(csv)) return [];
    let list = csv.trim().split(",");
    for (let i = 0; i < list.length; i++) {
        if (list[i].trim() === "") list.splice(i, 1);
    }
    return list
}

// returns list of errors if something has invalid values
const validateWork = (work) => {
    const errors = {}
    if (isBlankOrNull(work.title)){
        errors.title = "Your title must have text"
    }
    const fandomTags = parseTags(work.fandomTags)
    if (fandomTags.error) {
        errors.fandomTags = fandomTags.error
    }
    const relationshipTags = parseTags(work.relationshipTags)
    if (relationshipTags.error) {
        errors.relationshipTags = relationshipTags.error
    }
    const generalTags = parseTags(work.generalTags)
    if (generalTags.error) {
        errors.generalTags = generalTags.error
    }
    for (let i = 0; i < work.chapters.length; i++) {
        if (isBlankOrNull(work.chapters[i].text)){
            if (!errors.chapters) errors.chapters = []
            errors.chapters[i] = errors.chapters[i] || {};
            errors.chapters[i].text = "Chapter cannot be blank";
        }
    }
    if (Object.keys(errors).length !== 0){ return {errors}}
    work.fandomTags = fandomTags;
    work.relationshipTags = relationshipTags;
    work.generalTags = generalTags;
    for (let i = 0; i < work.chapters.length; i++) {
        if (isBlankOrNull(work.chapters[i].title)){
            work.chapters[i].title = `Chapter ${i + 1}`
        }
    }
    return {work}
}

const getWork = async (id) => {
    work = await Work.findById(id);
    if (!work) return null;
    work.fandomTags = turnTagsToString(work.fandomTags);
    work.relationshipTags = turnTagsToString(work.relationshipTags);
    work.generalTags = turnTagsToString(work.generalTags);
    return work;
}

const turnTagsToString = (tagArray) => {
    let tagString = "";
    tagArray.map(tag => {tagString += tag + ", "});
    if (tagString) tagString = tagString.slice(0, -2);
    return tagString
}

function isBlankOrNull(value) {
    return value == null || (typeof value === "string" && value.trim().length === 0);
}


module.exports = router;