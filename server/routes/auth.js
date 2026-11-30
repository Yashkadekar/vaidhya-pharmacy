import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { db } from '../db.js';
import { generateToken, authenticateToken } from '../middleware/auth.js';

const router = Router();

router.post('/register', async (req, res) => {
  try {
    const { name, email, phone = '', password } = req.body || {};

    if (!name || !email || !password) {
      return res.status(400).json({ detail: 'Name, email, and password are required' });
    }

    if (password.length < 6) {
      return res.status(400).json({ detail: 'Password must be at least 6 characters' });
    }

    const existing = await db.users.findByEmail(email);
    if (existing) {
      return res.status(400).json({ detail: 'Email is already registered' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await db.users.create({
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
      passwordHash,
      role: 'customer',
    });

    const token = generateToken(user);
    return res.status(201).json({
      access_token: token,
      token_type: 'bearer',
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
      },
    });
  } catch (err) {
    console.error('Registration error:', err);
    return res.status(500).json({ detail: 'Registration failed. Please try again.' });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body || {};

    if (!email || !password) {
      return res.status(400).json({ detail: 'Email and password are required' });
    }

    const user = await db.users.findByEmail(email);
    if (!user) {
      return res.status(401).json({ detail: 'Invalid email or password' });
    }

    const isValid = await bcrypt.compare(password, user.passwordHash);
    if (!isValid) {
      return res.status(401).json({ detail: 'Invalid email or password' });
    }

    const token = generateToken(user);
    return res.json({
      access_token: token,
      token_type: 'bearer',
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
      },
    });
  } catch (err) {
    console.error('Login error:', err);
    return res.status(500).json({ detail: 'Login failed. Please try again.' });
  }
});

router.get('/me', authenticateToken, async (req, res) => {
  return res.json(req.user);
});

router.post('/google', async (req, res) => {
  try {
    const { credential, email: rawEmail, name: rawName } = req.body || {};
    let email = rawEmail;
    let name = rawName;

    if (credential) {
      const verifyRes = await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(credential)}`);
      if (!verifyRes.ok) {
        return res.status(401).json({ detail: 'Invalid Google credential' });
      }
      const payload = await verifyRes.json();
      email = payload.email;
      name = payload.name || payload.email.split('@')[0];
    }

    if (!email) {
      return res.status(400).json({ detail: 'Google account email is required' });
    }

    let user = await db.users.findByEmail(email);
    if (!user) {
      const randomHash = await bcrypt.hash(Math.random().toString(36).slice(2) + Date.now(), 10);
      user = await db.users.create({
        name: (name || email.split('@')[0]).trim(),
        email: email.trim(),
        phone: '',
        passwordHash: randomHash,
        role: 'customer',
      });
    }

    const token = generateToken(user);
    return res.json({
      access_token: token,
      token_type: 'bearer',
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
      },
    });
  } catch (err) {
    console.error('Google auth error:', err);
    return res.status(500).json({ detail: 'Google sign-in failed. Please try again.' });
  }
});

router.put('/profile', authenticateToken, async (req, res) => {
  try {
    const { name, phone } = req.body || {};
    const updated = await db.users.updateProfile(req.user.id, { name, phone });
    if (!updated) return res.status(404).json({ detail: 'User not found' });
    return res.json({
      id: updated.id,
      name: updated.name,
      email: updated.email,
      phone: updated.phone || '',
      role: updated.role,
    });
  } catch (err) {
    return res.status(500).json({ detail: 'Failed to update profile' });
  }
});

export default router;
