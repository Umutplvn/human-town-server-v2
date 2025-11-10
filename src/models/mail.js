"use strict";

const mongoose = require("mongoose");

const MailSchema = new mongoose.Schema(
  {
    from: { type: mongoose.Schema.Types.ObjectId, ref: "Admin", required: true },
    to: { 
      type: mongoose.Schema.Types.ObjectId, 
      ref: "Admin", 
      default: null, 
    }, // Sistem içi alıcı (ID)
    externalEmail: { type: String, default: null }, // Sistem dışı alıcı (E-posta adresi)
    subject: { type: String, required: true },
    message: { type: String, required: true },
    isExternal: { type: Boolean, default: false }, // Sistem dışı gönderim mi?
    
    deletedBySender: { type: Boolean, default: false }, 
    deletedByReceiver: { type: Boolean, default: false }, 
  },
  { timestamps: true }
);

module.exports = mongoose.model("Mail", MailSchema);