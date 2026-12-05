const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { db } = require('../config/db');

// @route   GET /api/customers
// @desc    Get all customers for the logged-in merchant
router.get('/', auth, async (req, res) => {
  try {
    const customers = await db.Customer.find({ userId: req.user.id });
    res.json(customers);
  } catch (error) {
    console.error('Fetch customers error:', error.message);
    res.status(500).json({ message: 'Server error retrieving customers' });
  }
});

// @route   POST /api/customers
// @desc    Create a new customer
router.post('/', auth, async (req, res) => {
  const { name, email, phone, address, company } = req.body;

  if (!name) {
    return res.status(400).json({ message: 'Customer name is required' });
  }

  try {
    const newCustomer = await db.Customer.create({
      userId: req.user.id,
      name,
      email: email || '',
      phone: phone || '',
      address: address || '',
      company: company || ''
    });

    res.status(201).json(newCustomer);
  } catch (error) {
    console.error('Create customer error:', error.message);
    res.status(500).json({ message: 'Server error creating customer' });
  }
});

// @route   PUT /api/customers/:id
// @desc    Update customer details
router.put('/:id', auth, async (req, res) => {
  const { name, email, phone, address, company } = req.body;

  try {
    // Verify customer belongs to this user
    const customer = await db.Customer.findById(req.params.id);
    if (!customer) {
      return res.status(404).json({ message: 'Customer not found' });
    }

    if (customer.userId !== req.user.id) {
      return res.status(401).json({ message: 'Unauthorized action' });
    }

    const updatedCustomer = await db.Customer.findByIdAndUpdate(
      req.params.id,
      {
        name,
        email,
        phone,
        address,
        company
      },
      { new: true }
    );

    res.json(updatedCustomer);
  } catch (error) {
    console.error('Update customer error:', error.message);
    res.status(500).json({ message: 'Server error updating customer' });
  }
});

// @route   DELETE /api/customers/:id
// @desc    Delete a customer
router.delete('/:id', auth, async (req, res) => {
  try {
    const customer = await db.Customer.findById(req.params.id);
    if (!customer) {
      return res.status(404).json({ message: 'Customer not found' });
    }

    if (customer.userId !== req.user.id) {
      return res.status(401).json({ message: 'Unauthorized action' });
    }

    await db.Customer.findByIdAndDelete(req.params.id);
    res.json({ message: 'Customer deleted successfully' });
  } catch (error) {
    console.error('Delete customer error:', error.message);
    res.status(500).json({ message: 'Server error deleting customer' });
  }
});

module.exports = router;
