"use strict";

const Admin = require("../models/admin");
const Mail = require("../models/mail");
const mailgun = require("mailgun-js");

// Mailgun Bağlantısı
const mg = mailgun({ 
  apiKey: process.env.MAILGUN_API_KEY, 
  domain: process.env.MAILGUN_DOMAIN 
});

// --------------------- Helper: Tam Kullanıcıyı Getir ---------------------
// Authorization middleware'i req.user'ı ID olarak set ettiği için kullanılır.
async function getFullUserFromRequest(req) {
  if (!req.user) return null; 
  return Admin.findById(req.user); 
}

// --------------------- Controller ---------------------
module.exports = {

  // ---------------- List Users ----------------
  list: async (req, res) => {
    try {
      const users = await Admin.find().select("-password");
      res.json({ error: false, users });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: true, message: "Kullanıcı listesi alınamadı." });
    }
  },

  // ---------------- Delete User ----------------
  deleteUser: async (req, res) => {
    try {
      // Owner yetkisi kontrolü buraya eklenebilir.
      const { userId } = req.body;
      if (!userId) return res.status(400).json({ error: true, message: "userId gerekli." });

      await Admin.deleteOne({ _id: userId });
      res.json({ error: false, message: "Kullanıcı silindi." });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: true, message: "Kullanıcı silinemedi." });
    }
  },

  // ---------------- Send Mail ----------------
  sendMail: async (req, res) => {
    try {
      const fromUser = await getFullUserFromRequest(req); 
      if (!fromUser) return res.status(401).json({ error: true, message: "Yetkisiz veya geçersiz token." });

      const { toEmail, subject, message } = req.body;
      if (!toEmail || !subject || !message)
        return res.status(400).json({ error: true, message: "Tüm alanları doldurun." });

      // 1. Alıcının Sistem İçi mi Dışı mı Olduğunu Belirle
      const isInternal = toEmail.endsWith("@human.town");
      let toUser = null;
      let mail;

      if (isInternal) {
        // Sistem İçi (@human.town) - DB'de arıyoruz
        toUser = await Admin.findOne({ email: toEmail });
      }

      // 2. DB'ye Kayıt İşlemi
      if (toUser) {
          // Sistem İçi Alıcı DB'de bulundu. (Kayıt Tipi: İç)
          mail = await Mail.create({
              from: fromUser._id,
              to: toUser._id,
              subject,
              message,
              isExternal: false,
          });
      } else {
          // Sistem Dışı Alıcı (veya bulunamayan @human.town adresi). (Kayıt Tipi: Dış)
          mail = await Mail.create({
              from: fromUser._id,
              externalEmail: toEmail, 
              subject,
              message,
              isExternal: true, 
          });
      }
      
      // 3. Mailgun Üzerinden Gönderim
      // FROM adresi: Kullanıcının kendi @human.town adresi (Mailgun'da doğrulanmış olmalı)
      const data = {
        from: `${fromUser.name} <${fromUser.email}>`, 
        to: toEmail,                                
        subject,
        text: message
      };

      mg.messages().send(data, function (error, body) {
        if (error) console.error("Mailgun error:", error);
      });

      res.json({ error: false, mail, message: "Mail başarıyla gönderildi." });

    } catch (err) {
      console.error(err);
      res.status(500).json({ error: true, message: "Mail gönderilemedi." });
    }
  },

  // ---------------- List Received Mails (Inbox) ----------------
  inbox: async (req, res) => {
    try {
      const userId = req.user; 
      if (!userId) return res.status(401).json({ error: true, message: "Yetkisiz." });

      // Sadece sistem içi (isExternal: false) ve silinmemiş mailleri listele
      const mails = await Mail.find({ 
          to: userId, 
          deletedByReceiver: false, 
          isExternal: false // Sadece DB'de kaydı tutulan iç mailler
      })
        .populate("from", "name email")
        .sort({ createdAt: -1 });

      res.json({ error: false, mails });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: true, message: "Inbox alınamadı." });
    }
  },

  // ---------------- List Sent Mails ----------------
  sent: async (req, res) => {
    try {
      const userId = req.user; 
      if (!userId) return res.status(401).json({ error: true, message: "Yetkisiz." });

      // Gönderilen mailleri listele (to veya externalEmail alanı dolu olanlar)
      const mails = await Mail.find({ from: userId, deletedBySender: false })
        .populate("to", "name email") // Sistem içi alıcı varsa getir
        .sort({ createdAt: -1 });

      res.json({ error: false, mails });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: true, message: "Gönderilen mailler alınamadı." });
    }
  },

  // ---------------- Delete Mail (for both sides) ----------------
  deleteMail: async (req, res) => {
    try {
      const userId = req.user; 
      if (!userId) return res.status(401).json({ error: true, message: "Yetkisiz." });

      const { mailId } = req.params;
      const mail = await Mail.findById(mailId);
      if (!mail) return res.status(404).json({ error: true, message: "Mail bulunamadı." });

      // Sadece iç maillerde alıcı silme mantığı çalışır
      if (!mail.isExternal) {
        // Kullanıcı gönderici ise
        if (mail.from.toString() === userId.toString()) mail.deletedBySender = true;
        // Kullanıcı alıcı ise
        if (mail.to && mail.to.toString() === userId.toString()) mail.deletedByReceiver = true;

        // İki taraf da sildiyse tamamen sil
        if (mail.deletedBySender && mail.deletedByReceiver) {
          await Mail.deleteOne({ _id: mailId });
        } else {
          await mail.save();
        }
      } else {
        // Dış mail ise, sadece gönderenin silme hakkı vardır.
        if (mail.from.toString() === userId.toString()) {
             await Mail.deleteOne({ _id: mailId });
        } else {
            return res.status(403).json({ error: true, message: "Bu maili silme yetkiniz yok." });
        }
      }

      res.json({ error: false, message: "Mail silindi." });

    } catch (err) {
      console.error(err);
      res.status(500).json({ error: true, message: "Mail silinemedi." });
    }
  }
};