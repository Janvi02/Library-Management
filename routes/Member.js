const express = require('express');
const authenticateToken = require('../middleware/Authmiddleware');

const router = express.Router();

const dataStore = {
  members: [],
  lastMemberId: 0,
};

const findMemberById = (id) => dataStore.members.find(m => m.id === id);

router.get('/', authenticateToken, (req, res) => {
  res.json({
    success: true,
    count: dataStore.members.length,
    members: dataStore.members,
  });
});

router.post('/', authenticateToken, (req, res) => {
  console.log('POST /api/members called');
  console.log('Request body:', req.body);
  console.log('User from token:', req.user);

  const { name, email, book } = req.body;

  if (!name || !email || !book) {
    return res.status(400).json({
      success: false,
      message: 'Name, email, and book are required',
    });
  }

  const newMember = {
    id: ++dataStore.lastMemberId,
    name,
    email,
    book,
    createdAt: new Date().toISOString(),
    createdBy: req.user.userId,
  };

  dataStore.members.push(newMember);

  res.status(201).json({
    success: true,
    message: 'Member added successfully',
    member: newMember,
  });
});

router.put('/:id', authenticateToken, (req, res) => {
  const memberId = parseInt(req.params.id);
  const member = findMemberById(memberId);

  if (!member) {
    return res.status(404).json({
      success: false,
      message: 'Member not found',
    });
  }

  const { name, email, book } = req.body;

  if (name) member.name = name;
  if (email) member.email = email;
  if (book) member.book = book;
  member.updatedAt = new Date().toISOString();

  res.json({
    success: true,
    message: 'Member updated successfully',
    member,
  });
});

router.delete('/:id', authenticateToken, (req, res) => {
  const memberId = parseInt(req.params.id);
  const initialLength = dataStore.members.length;

  dataStore.members = dataStore.members.filter(m => m.id !== memberId);

  if (dataStore.members.length === initialLength) {
    return res.status(404).json({
      success: false,
      message: 'Member not found',
    });
  }

  res.json({
    success: true,
    message: 'Member deleted successfully',
  });
});

module.exports = router;
