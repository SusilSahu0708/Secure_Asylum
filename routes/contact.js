const express = require("express");
const router = express.Router();
const nodemailer = require("nodemailer");

router.get("/contact", (req, res) => {
    res.render("./listing/contact.ejs");
});

router.post("/contact", async (req, res) => {
    try {
        const { name, email, subject, message } = req.body;

        const transporter = nodemailer.createTransport({
            service: "gmail",
            auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_PASS,
            },
        });

        await transporter.sendMail({
            from: email,
            to: process.env.EMAIL_USER,
            subject: `[Wanderlust] ${subject}`,
            html: `
        <h3>New Contact Message</h3>
        <p><b>Name:</b> ${name}</p>
        <p><b>Email:</b> ${email}</p>
        <p><b>Subject:</b> ${subject}</p>
        <p><b>Message:</b></p>
        <p>${message}</p>
      `,
        });

        req.flash("success", `Thanks ${name}! We'll get back to you soon.`);
        res.redirect("/contact");

    } catch (err) {
        console.error(err);
        req.flash("error", "Failed to send message. Please try again.");
        res.redirect("/contact");
    }
});

module.exports = router;