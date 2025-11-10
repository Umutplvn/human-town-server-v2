"use strict";

const Admin = require("../models/admin");
const Token = require("../models/token");
const passwordEncrypt = require("../helpers/passwordEncrypt");
/* -------------------------------------------------------
    EXPRESSJS -Human Town Project
------------------------------------------------------- */

module.exports = {
  create: async (req, res) => {
    try {
      let passcode = Math.floor(Math.random() * 100000) + 2000;
      const { name, email, password } = req.body;
      const user = await Admin.findOne({ email });
      const upName = name?.charAt(0).toUpperCase() + name?.slice(1).toLowerCase();
  
      if (!name || !email || !password) {
        return res.status(400).send({
          error: true,
          message: "Please fill the required credentials.",
        });
      }
  
      if (user) {
        return res.status(400).send({ error: true, message: "The email address is already in use." });
      }
  
      const newUser = await Admin.create({
        name,
        email,
        password: passwordEncrypt(password),
        owner: false,
        authorization: false,
        verified: false,
      });
  
      const tokenData = "Token " + passwordEncrypt(newUser._id + `${new Date()}`);
      await Token.create({ userId: newUser._id, token: tokenData });
  
  
      res.send({
        error: false,
        result: newUser,
        Token: tokenData,
        passcode,
      });
  
    } catch (error) {
      console.error("Error during user creation:", error);
      res.status(500).send({
        error: true,
        message: "An error occurred while processing your request.",
      });
    }
  },
  

  update: async (req, res) => {
    const { updateData } = req.body;
    const { userId } = req.params;
  
    if (updateData.password) {
      updateData.password = passwordEncrypt(updateData.password); 
    }
  
    try {
      const result = await Admin.findOneAndUpdate(
        { _id: userId },
        updateData,
        { new: true, runValidators: true }
      );
  
      res.send({
        error: false,
        result
      });
    } catch (error) {
      console.error("Update failed:", error);
      res.status(500).send({
        error: true,
        message: "Failed!"
      });
    }
  },

  verify: async (req, res) => {
  
    const {  userId } = req.params;

      const updatedUser = await Admin.findOneAndUpdate(
        { _id: userId },
        {verified:true},
        { new: true, runValidators: true }
      );
      res.status(202).send({
        error: false,
        result: updatedUser,
      });
    
    
  },

  updatePassword: async (req, res) => {
    const password = req.body.password;

    await Admin.updateOne(
      { _id: req.user },
      { password: passwordEncrypt(password) },
      {
        runValidators: true,
      }
    );

    const newData = await Admin.findOne({ _id: req.user });
    res.status(202).send({
      error: false,
      message: "Password has changed successfully.",
      newData,
    });
  },

  delete: async (req, res) => {
    const { userId } = req.body;
    const data = await Admin.deleteOne({ _id: userId });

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


  updateForgottenPassword: async (req, res) => {
    const password = req.body.password;
    const {userId}=req.params

    await Admin.updateOne(
      { _id: userId },
      { password: passwordEncrypt(password) },
      {
        runValidators: true,
      }
    );
    const newData = await Admin.findOne({ _id: userId });
    const tokenData = "Token " + passwordEncrypt(userId + `${new Date()}`);
    await Token.create({ userId: userId, token: tokenData });

    res.status(202).send({
      error: false,
      message: "Password has changed successfully.",
      result: newData,
      Token: tokenData
    });
  },



  list: async (req, res) => {
    const data = await req.getModelList(Admin);
    const user = req.user;
    const isAdmin = await Admin.findOne({ _id: user });

    if(isAdmin.owner){
      res.status(200).send({
        error: false,
        count: data.length,
        result: data,
      });
    }else{
      res.status(200).send({
        error: false,
        result: "You have no authorization to see this page.",
      });
    }

  },
};
