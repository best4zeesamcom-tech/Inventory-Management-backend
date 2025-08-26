const Item = require('../models/Item');
const AuditLog = require('../models/AuditLog');

// Transfer stock between showrooms
exports.transferStock = async (req, res) => {
  const { itemId, from, to, quantity, performedBy } = req.body;

  const item = await Item.findById(itemId);
  if (!item) return res.status(404).json({ message: 'Item not found' });

  if (item.quantity[from] < quantity)
    return res.status(400).json({ message: 'Insufficient stock in source showroom' });

  const oldFrom = item.quantity[from];
  const oldTo = item.quantity[to];

  // Update quantities
  item.quantity[from] -= quantity;
  item.quantity[to] += quantity;
  await item.save();

  // Log it
  const log = new AuditLog({
    action: 'Transfer',
    item: item.itemName,
    performedBy,
    oldValue: oldFrom,
    newValue: item.quantity[from]
  });
  await log.save();

  res.json({ message: 'Transfer successful', item });
};
