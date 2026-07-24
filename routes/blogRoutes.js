const express = require("express");
const router = express.Router();
const Blog = require('../model/Blog')

/* for uload file */
const path = require('path');
const multer = require('multer');

/* auth*/
const auth = require("../middleware/auth")

router.get("/add-blog", async (req, res, next) => {
    try {
        const response = await Blog.find({})

        res.status(200).json(
            {
                success: true,
                records: response
            }
        )
    }
    catch (err) {
        console.error("Error fetching blog:", err);
        res.status(500).json({ message: "Failed to fetch blog" });
    }

})


/* ---- 1. Multer config right here ---- */
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/');                             // uploads/ folder (create if not exists)
    },
    filename: (req, file, cb) => {
        const unique = Date.now() + path.extname(file.originalname);
        cb(null, file.fieldname + '-' + unique);          // images-169...jpg
    }
});
const upload = multer({ storage }).single('images');  // field name = images


router.post("/add-blog", auth, async (req, res, next) => {
    try {

        // console.log(req.body);
        upload(req, res, async err => {
            if (err) return res.status(400).json({ msg: 'Image upload error', success: false });

            // console.log(req.user);
            // console.log(req.body);
            // return



            // console.log(req.body);
            const { catename, blogtitle, blogauthor, blogdescription, images } = req.body; // destruning 
            // console.log(catename + " " + blogtitle);
            if (!blogdescription || !blogdescription.trim()) {
                return res.status(400).json({ msg: 'Description is required', success: false });
            }

            const blog = await Blog.create({
                author: req.user._id,
                catename: catename,
                blogtitle: blogtitle,
                blogauthor: req.user.name || blogauthor,
                blogdescription: blogdescription,
                images: req.file ? req.file.filename : ''
            });

            res.status(201).json({ msg: 'Blog published', success: true });

        })






    }
    catch (err) {
        console.error("Error fetching blog:", err);
        res.status(500).json({ message: "Failed to fetch blog" });
    }

})

router.get("/blog-cate/:id", async (req, res, next) => {
    try {
        const c_name = req.params.id
        const response = await Blog.find({ catename: c_name })
        console.log(response);
        res.status(200).json(
            {
                success: true,
                caterecords: response
            }
        )

    } catch (err) {
        console.error("Error fetching blog:", err);
        res.status(500).json({ message: "Failed to fetch blog" });
    }


})

router.get("/blog-details/:id", async (req, res, next) => {
    try {
        const { id } = req.params
        const response = await Blog.findById({ _id: id })
        return res.status(200).json({
            success: true,
            record: response
        })
    }
    catch (err) {
        console.error("Error fetching blog:", err);
        res.status(500).json({ message: "Failed to fetch blog" });
    }
})

router.get("/blog-list", auth, async (req, res, next) => {
    try {
       
        const userId = req.user._id;

        // console.log(req.user);
        const blogs = await Blog.find({ author: userId }).sort({ createdAt: -1 });
        // console.log("Number of blogs found:", blogs.length);

        res.status(200).json({ blogs });

    }
    catch (err) {
        console.error("Error fetching blog:", err);
        res.status(500).json({ message: "Failed to fetch blog" });
    }
})


module.exports = router;