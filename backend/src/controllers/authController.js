const authService = require('../services/authService');

async function register(req, res) {
  const result = await authService.register(req.validated.body);
  res.status(201).json({ data: result });
}

async function login(req, res) {
  const result = await authService.login(req.validated.body);
  res.json({ data: result });
}

async function me(req, res) {
  res.json({ data: req.user });
}

async function refresh(req, res) {
  const result = await authService.refresh(req.validated.body.refreshToken);
  res.json({ data: result });
}

async function logout(req, res) {
  await authService.logout({
    userId: req.user.id,
    sessionId: req.auth.sessionId,
  });
  res.json({ data: { message: 'Logged out successfully' } });
}

module.exports = { register, login, refresh, me, logout };
