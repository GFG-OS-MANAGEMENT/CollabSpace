const jwt = require('jsonwebtoken');
const { randomUUID } = require('node:crypto');
const env = require('../config/env');

function signAccessToken(user, sessionId) {
  return jwt.sign(
    { sub: user.id, sid: sessionId, jti: randomUUID(), type: 'access' },
    env.JWT_SECRET,
    {
      expiresIn: env.JWT_EXPIRES_IN,
    }
  );
}

function signRefreshToken(user, sessionId, tokenId) {
  return jwt.sign(
    { sub: user.id, sid: sessionId, jti: tokenId, type: 'refresh' },
    env.JWT_REFRESH_SECRET,
    {
      expiresIn: env.JWT_REFRESH_EXPIRES_IN,
    }
  );
}

function verifyAccessToken(token) {
  return jwt.verify(token, env.JWT_SECRET);
}

function verifyRefreshToken(token) {
  return jwt.verify(token, env.JWT_REFRESH_SECRET);
}

function getTokenExpiration(token) {
  const payload = jwt.decode(token);
  if (!payload || typeof payload !== 'object' || typeof payload.exp !== 'number') {
    throw new Error('Token is missing its expiration');
  }
  return new Date(payload.exp * 1000);
}

module.exports = {
  signAccessToken,
  signRefreshToken,
  verifyAccessToken,
  verifyRefreshToken,
  getTokenExpiration,
};
