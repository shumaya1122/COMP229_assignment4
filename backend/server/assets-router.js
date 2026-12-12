import express from "express";
//const express = require("express");
const router = express.Router();
const ASSET_BASE_URL = process.env.ASSET_BASE_URL || "";
const imageRegex = /\/.+\.(svg|png|jpg|png|jpeg)$/; // You can add other image formats
const videoRegex = /\/.+\.(mp4|ogv)$/
router.get(imageRegex, (req, res) => {
  const filePath = req.path;
  res.redirect(303, `${ASSET_BASE_URL}${filePath}`);
});
router.get(videoRegex, (req, res) => {
  const filePath = req.path;
  res.redirect(303, `${ASSET_BASE_URL}${filePath}`);
});
//module.exports = router;
export default router;

