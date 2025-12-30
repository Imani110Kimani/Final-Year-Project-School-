// Middleware to allow only admin users
export default function adminOnly(req, res, next) {
  console.log('adminOnly middleware req.user:', req.user);
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Forbidden: Admins only' });
  }
  next();
}
