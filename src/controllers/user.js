"use strict";

const sendEmail = require("../helpers/sendEmail");
const User = require("../models/user");
const Admin = require("../models/admin");
const confirmationEmail = require("../helpers/confirmationEmail");

/* -------------------------------------------------------
    EXPRESSJS - How To Sell Project
------------------------------------------------------- */

module.exports = {
  create: async (req, res) => {
    // Yeni modeldeki alan isimleri burada:
    const {
      email,
      name,
      lastName,
      phone,
      insta,
      companyName,
      companyWebsite,
      role,
      teamSize,
      goal,
      challenge,
      urgency,
      investment,
      when,
    } = req.body;

    try {
      // User.create içinde de yeni alanları gönderiyoruz:
      const data = await User.create({
        email,
        name,
        lastName,
        phone,
        insta,
        companyName,
        companyWebsite,
        role,
        teamSize,
        goal,
        challenge,
        urgency,
        investment,
        when,
      });

     
      await sendEmail(email, name, lastName, phone, insta, companyName, companyWebsite, role, teamSize, goal, challenge, urgency, investment, when);
      await confirmationEmail(email, name, lastName, phone, insta, companyName, companyWebsite, role, teamSize, goal, challenge, urgency, investment, when);

      res.send({
        error: false,
        result: data,
      });

    } catch (error) {
      console.error("Error creating user or sending email:", error);
      res.status(500).send({
        error: true,
        message: "An error occurred while processing your request.",
      });
    }
  },

  update: async (req, res) => {
    const { updateData } = req.body;
    const { userId } = req.params;

    const updatedUser = await User.findOneAndUpdate(
      { _id: userId },
      updateData,
      { new: true, runValidators: true }
    );
    res.status(202).send({
      error: false,
      result: updatedUser,
    });
  },

  delete: async (req, res) => {
    const { userId } = req.body;
    const data = await User.deleteOne({ _id: userId });

    if (data.deletedCount >= 1) {
      res.send({
        message: "Successfully deleted",
      });
    } else {
      res.send({
        message: "There is no recording to be deleted.",
      });
    }
  },

  list: async (req, res) => {
    const data = await req.getModelList(User);
    const user = req.user;
    const isAdmin = await Admin.findOne({ _id: user });

    if (isAdmin.authorization) {
      res.status(200).send({
        error: false,
        count: data.length,
        result: data,
      });
    } else {
      res.status(200).send({
        error: false,
        result: "You have no authorization to see this page!",
      });
    }
  },
};
