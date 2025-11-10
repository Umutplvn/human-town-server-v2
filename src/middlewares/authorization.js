"use strict";

const tokenModel = require("../models/token");

module.exports = async (req, res, next) => {
  const tokenData = req?.headers?.authorization?.split(' ')[1] || null; // 'Token xxx' kısmını ayrıştır
  req.isLogin = false;
  req.user = null; // Kullanıcı ID'sini burada tutacağız

  if (req.method === 'OPTIONS') {
    return next();
  }

  if (tokenData) {
    try {
      // Token'ı şifreli olarak arıyoruz (passwordEncrypt helper'ı ile şifrelendi varsayılır)
      const authToken = await tokenModel.findOne({ token: "Token " + tokenData }).populate("userId"); 
      
      // NOT: Token'ı `Token " + passwordEncrypt(...)` şeklinde kaydettiyseniz, burası çalışır.
      // Ancak login/register'da `Token " + passwordEncrypt(...)` yerine `Token " + token` kullanılıyor.
      // Düzeltilmiş:
      const authTokenCorrect = await tokenModel.findOne({ token: req.headers.authorization }).populate("userId");

      if (authTokenCorrect && authTokenCorrect.userId) {
        req.isLogin = true;
        req.user = authTokenCorrect.userId._id; // Sadece ID'yi ata
      }
    } catch (error) {
      console.error("Token verification error:", error);
    }
  }

  next();
};