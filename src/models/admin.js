"use strict";

/* -------------------------------------------------------
    EXPRESSJS - Human Town Project
------------------------------------------------------- */

const mongoose = require("mongoose");

const adminSchema = new mongoose.Schema({
  name: { type: String, trim: true, required: true },
  email: { 
    type: String, 
    trim: true, 
    required: true, 
    unique: true,
    // Sadece @human.town uzantısı kabul edilir
    validate: {
        validator: function(v) {
            return v.endsWith("@human.town");
        },
        message: props => `${props.value} geçerli bir @human.town adresi değil!`
    }
  },
  password: { type: String, trim: true, required: true },
  owner: { type: Boolean, default: false },
  authorization: { type: Boolean, default: false },
  verified: { type: Boolean, default: false },
}, { timestamps: true });

module.exports = mongoose.model("Admin", adminSchema);