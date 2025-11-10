"use strict";

const Admin = require("../models/admin");
const Token = require("../models/token");
const passwordEncrypt = require("../helpers/passwordEncrypt");

module.exports = {

  // ---------------- Register ----------------
  register: async (req, res) => {
    try {
      const { name, email, password } = req.body;

      if (!name || !email || !password) {
        return res.status(400).json({ error: true, message: "Tüm alanları doldurun." });
      }

      // Sadece @human.town uzantısı kabul (Modelde de kontrol ediliyor)
      if (!email.endsWith("@human.town")) {
        return res.status(400).json({ error: true, message: "Sadece @human.town uzantısı kabul edilir." });
      }

      const existingUser = await Admin.findOne({ email });
      if (existingUser) {
        return res.status(400).json({ error: true, message: "Bu e-posta zaten kullanımda." });
      }

      const newUser = await Admin.create({
        name,
        email,
        password: passwordEncrypt(password),
        owner: false,
        authorization: false,
        verified: false,
      });

      // Token oluşturma:
      const tokenString = "Token " + passwordEncrypt(newUser._id + `${new Date()}`);
      await Token.create({ userId: newUser._id, token: tokenString });

      res.status(201).json({
        error: false,
        user: newUser,
        Token: tokenString, // Token String'i döndür
      });

    } catch (err) {
      console.error(err);
      res.status(500).json({ error: true, message: "Kayıt başarısız." });
    }
  },

  // ---------------- Login ----------------
  login: async (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) return res.status(401).json({ error: true, message: "Email ve şifre gerekli." });

    const user = await Admin.findOne({ email, password: passwordEncrypt(password) });
    if (!user) return res.status(401).json({ error: true, message: "Giriş bilgileri yanlış." });

    // Yeni token oluştur ve eskisini silme (birden fazla cihaz için token tutma mantığı)
    const tokenString = "Token " + passwordEncrypt(user._id + `${new Date()}`);
    await Token.create({ userId: user._id, token: tokenString });

    res.status(200).json({ error: false, user, Token: tokenString });
  },

  logout: async (req, res) => {
    try {
      const token = req.headers.authorization;
      if (token) await Token.deleteOne({ token });

      res.status(200).json({ error: false, message: "Başarıyla çıkış yapıldı." });
    } catch (err) {
      res.status(500).json({ error: true, message: "Çıkış yapılamadı." });
    }
  }
};