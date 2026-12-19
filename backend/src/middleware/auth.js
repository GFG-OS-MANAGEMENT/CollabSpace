const prisma = require('../lib/prisma');
const { verifyAccessToken } = require('../lib/jwt');
const { AppError } = require('../lib/errors');

const authUserSelect = {
  id: true,
  name: true,
  email: true,
  college: true,
  createdAt: true,
};

async function requireAuth(req, res, next) {
  try {
    const header = req.get('authorization') || '';
    const [scheme, token] = header.split(' ');

    if (scheme !== 'Bearer' || !token) {
      throw new AppError(401, 'Authentication required', 'UNAUTHORIZED');
    }

    let payload;
    try {
      payload = verifyAccessToken(token);
    } catch {
      throw new AppError(401, 'Invalid or expired token', 'INVALID_TOKEN');
    }

    if (
      !payload ||
      typeof payload !== 'object' ||
      typeof payload.sub !== 'string' ||
      typeof payload.jti !== 'string' ||
      typeof payload.sid !== 'string' ||
      typeof payload.exp !== 'number' ||
      payload.type !== 'access'
    ) {
      throw new AppError(401, 'Invalid or expired token', 'INVALID_TOKEN');
    }

    const session = await prisma.authSession.findUnique({
      where: { id: payload.sid },
      include: { user: { select: authUserSelect } },
    });

    if (
      !session ||
      session.userId !== payload.sub ||
      session.expiresAt <= new Date()
    ) {
      throw new AppError(401, 'Invalid or expired token', 'INVALID_TOKEN');
    }

    req.user = session.user;
    req.auth = {
      sessionId: payload.sid,
      expiresAt: new Date(payload.exp * 1000),
    };
    next();
  } catch (error) {
    next(error);
  }
}

module.exports = { requireAuth, authUserSelect };
