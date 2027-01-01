const bcrypt = require('bcryptjs');
const { randomUUID } = require('node:crypto');
const prisma = require('../lib/prisma');
const { AppError } = require('../lib/errors');
const {
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
  getTokenExpiration,
} = require('../lib/jwt');

const SALT_ROUNDS = 10;
const DUMMY_PASSWORD_HASH = bcrypt.hashSync('collabspace-dummy-password', SALT_ROUNDS);

function toAuthUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    college: user.college,
    createdAt: user.createdAt,
  };
}

async function createSession(user) {
  const sessionId = randomUUID();
  const refreshTokenId = randomUUID();
  const token = signAccessToken(user, sessionId);
  const refreshToken = signRefreshToken(user, sessionId, refreshTokenId);
  const expiresAt = getTokenExpiration(refreshToken);

  await prisma.authSession.create({
    data: { id: sessionId, userId: user.id, refreshTokenId, expiresAt },
  });

  return { token, refreshToken, user: toAuthUser(user) };
}

async function register({ name, email, password, college }) {
  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

  let user;
  try {
    user = await prisma.user.create({
      data: { name, email, passwordHash, college: college ?? null },
    });
  } catch (error) {
    if (error.code === 'P2002') {
      throw new AppError(409, 'An account with this email already exists', 'EMAIL_TAKEN');
    }
    throw error;
  }

  return createSession(user);
}

async function login({ email, password }) {
  const user = await prisma.user.findUnique({ where: { email } });
  const passwordHash = user ? user.passwordHash : DUMMY_PASSWORD_HASH;
  const passwordMatches = await bcrypt.compare(password, passwordHash);

  if (!user || !passwordMatches) {
    throw new AppError(401, 'Invalid email or password', 'INVALID_CREDENTIALS');
  }

  return createSession(user);
}

async function refresh(refreshToken) {
  let payload;
  try {
    payload = verifyRefreshToken(refreshToken);
  } catch {
    throw new AppError(401, 'Invalid or expired refresh token', 'INVALID_REFRESH_TOKEN');
  }

  if (
    !payload ||
    typeof payload !== 'object' ||
    typeof payload.sub !== 'string' ||
    typeof payload.sid !== 'string' ||
    typeof payload.jti !== 'string' ||
    typeof payload.exp !== 'number' ||
    payload.type !== 'refresh'
  ) {
    throw new AppError(401, 'Invalid or expired refresh token', 'INVALID_REFRESH_TOKEN');
  }

  const now = new Date();
  const session = await prisma.authSession.findUnique({
    where: { id: payload.sid },
    include: { user: true },
  });

  if (
    !session ||
    session.userId !== payload.sub ||
    session.refreshTokenId !== payload.jti ||
    session.expiresAt <= now
  ) {
    throw new AppError(401, 'Invalid or expired refresh token', 'INVALID_REFRESH_TOKEN');
  }

  const refreshTokenId = randomUUID();
  const token = signAccessToken(session.user, session.id);
  const nextRefreshToken = signRefreshToken(session.user, session.id, refreshTokenId);
  const expiresAt = getTokenExpiration(nextRefreshToken);
  const updated = await prisma.authSession.updateMany({
    where: {
      id: session.id,
      userId: session.userId,
      refreshTokenId: payload.jti,
      expiresAt: { gt: now },
    },
    data: { refreshTokenId, expiresAt },
  });

  if (updated.count !== 1) {
    throw new AppError(401, 'Invalid or expired refresh token', 'INVALID_REFRESH_TOKEN');
  }

  return { token, refreshToken: nextRefreshToken, user: toAuthUser(session.user) };
}

async function logout({ userId, sessionId }) {
  const result = await prisma.authSession.deleteMany({
    where: { id: sessionId, userId },
  });

  if (result.count !== 1) {
    throw new AppError(401, 'Invalid or expired token', 'INVALID_TOKEN');
  }
}

module.exports = { register, login, refresh, logout };
