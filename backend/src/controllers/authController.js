const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { User, Handler } = require('../config/db');
const { JWT_SECRET, JWT_EXPIRES_IN } = require('../config/config');
const { logAudit } = require('../middleware/auditLogger');

function generateToken(user) {
  return jwt.sign(
    {
      id: user._id,
      email: user.email,
      role: user.role,
      name: user.name
    },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN }
  );
}

exports.register = async (req, res, next) => {
  try {
    const { name, email, password, role = 'reporter', phone } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ success: false, error: 'Name, email and password are required' });
    }

    const existingUser = await User.findOne({ email: email.toLowerCase().trim() });
    if (existingUser) {
      return res.status(400).json({ success: false, error: 'A user with this email already exists' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const user = await User.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password: hashedPassword,
      role: ['admin', 'reporter', 'handler'].includes(role) ? role : 'reporter',
      phone: phone || ''
    });

    const token = generateToken(user);

    await logAudit({
      action: 'USER_REGISTERED',
      actorId: user._id,
      actorName: user.name,
      actorRole: user.role,
      targetEntity: 'USER',
      targetId: user._id,
      details: { email: user.email, role: user.role }
    });

    const safeUser = { ...user };
    delete safeUser.password;

    res.status(201).json({
      success: true,
      message: 'Account created successfully',
      token,
      user: safeUser
    });
  } catch (err) {
    next(err);
  }
};

exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, error: 'Email and password are required' });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user) {
      return res.status(401).json({ success: false, error: 'Invalid email or password' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ success: false, error: 'Invalid email or password' });
    }

    let handlerDetails = null;
    if (user.role === 'handler' && user.handlerId) {
      handlerDetails = await Handler.findById(user.handlerId);
    }

    const token = generateToken(user);

    await logAudit({
      action: 'USER_LOGIN',
      actorId: user._id,
      actorName: user.name,
      actorRole: user.role,
      targetEntity: 'USER',
      targetId: user._id,
      details: { email: user.email }
    });

    const safeUser = { ...user };
    delete safeUser.password;

    res.json({
      success: true,
      message: 'Authentication successful',
      token,
      user: safeUser,
      handler: handlerDetails
    });
  } catch (err) {
    next(err);
  }
};

exports.getProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }

    let handlerDetails = null;
    if (user.role === 'handler' && user.handlerId) {
      handlerDetails = await Handler.findById(user.handlerId);
    }

    const safeUser = { ...user };
    delete safeUser.password;

    res.json({
      success: true,
      user: safeUser,
      handler: handlerDetails
    });
  } catch (err) {
    next(err);
  }
};

