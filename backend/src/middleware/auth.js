const jwt = require('jsonwebtoken');
const User = require('../models/User');

module.exports = async function(req,res,next){
  const auth = req.headers['authorization'] || req.headers['Authorization'];
  if(!auth) return res.status(401).json({error:'Missing authorization header'});
  const parts = auth.split(' ');
  const token = parts.length===2 ? parts[1] : parts[0];
  try{
    const payload = jwt.verify(token, process.env.JWT_SECRET || 'devsecret');
    const user = await User.findById(payload.id).select('-passwordHash');
    if(!user) return res.status(401).json({error:'Invalid token'});
    req.user = user;
    next();
  }catch(err){
    return res.status(401).json({error:'Invalid token'});
  }
}
