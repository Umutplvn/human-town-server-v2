"use strict";

const router = require("express").Router();
const Admin = require("../controllers/admin");

// Tüm Admin yolları için yetkilendirme kontrolü
// Authorization Middleware'ı main app.js'te genel olarak çalıştığı için buraya ayrıca eklemeye gerek yok.

// ---------------- Kullanıcı işlemleri ----------------
router.get("/list", Admin.list);
router.delete("/delete-user", Admin.deleteUser);

// ---------------- Mail işlemleri ----------------
router.post("/send", Admin.sendMail);
router.get("/inbox", Admin.inbox);
router.get("/sent", Admin.sent);
router.delete("/delete-mail/:mailId", Admin.deleteMail); 

module.exports = router;