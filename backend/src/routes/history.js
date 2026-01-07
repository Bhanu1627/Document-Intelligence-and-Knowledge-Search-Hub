const express = require('express');
const router = express.Router();
const QueryHistory = require('../models/QueryHistory');
const auth = require('../middleware/auth');

router.get('/', auth, async (req,res)=>{
  const list = await QueryHistory.find({user: req.user._id}).sort({createdAt:-1}).limit(100);
  res.json(list);
});

module.exports = router;
