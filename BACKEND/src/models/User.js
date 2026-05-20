const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const { ROLES, ROLE_PREFIXES, USER_STATUSES } = require('../constants/roles');

const userSchema = new mongoose.Schema({
  systemId: {
    type: String,
    required: true,
    unique: true,
    immutable: true,
    index: true,
  },
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true,
    maxlength: [100, 'Name cannot exceed 100 characters'],
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    trim: true,
  },
  passwordHash: {
    type: String,
    required: true,
    select: false,
  },
  role: {
    type: String,
    enum: Object.values(ROLES),
    required: true,
  },
  department: {
    type: String,
    default: null,
  },
  deskNumber: {
    type: Number,
    default: null,
  },
  status: {
    type: String,
    enum: Object.values(USER_STATUSES),
    default: USER_STATUSES.ACTIVE,
  },
  refreshToken: {
    type: String,
    select: false,
  },
  lastLogin: {
    type: Date,
    default: null,
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null,
  },
}, {
  timestamps: true,
});

// Hash password before save
userSchema.pre('save', async function (next) {
  if (!this.isModified('passwordHash')) return next();
  const salt = await bcrypt.genSalt(12);
  this.passwordHash = await bcrypt.hash(this.passwordHash, salt);
  next();
});

// Compare password
userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.passwordHash);
};

// Generate unique system ID
userSchema.statics.generateSystemId = async function (role) {
  const prefix = ROLE_PREFIXES[role];
  if (!prefix) throw new Error('Invalid role for system ID generation');
  
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let systemId;
  let exists = true;

  while (exists) {
    let suffix = '';
    for (let i = 0; i < 6; i++) {
      suffix += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    systemId = `${prefix}-${suffix}`;
    exists = await this.findOne({ systemId });
  }

  return systemId;
};

// Don't return sensitive fields
userSchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.passwordHash;
  delete obj.refreshToken;
  delete obj.__v;
  return obj;
};

module.exports = mongoose.model('User', userSchema);
