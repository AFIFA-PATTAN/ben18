const express = require('express');
const {
  sendConnectionRequest,
  acceptConnection,
  getUserConnections,
  removeConnection
} = require('../controllers/connectionsController');
const { protect } = require('../middleware/auth');

const router = express.Router();

// Get user connections
router.get('/', protect, getUserConnections);

// Send connection request
router.post('/', protect, sendConnectionRequest);

// Accept/reject connection
router.put('/:id', protect, acceptConnection);

// Remove connection
router.delete('/:id', protect, removeConnection);

module.exports = router;
