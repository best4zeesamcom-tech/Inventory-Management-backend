const Item = require('../models/Item');
const AuditLog = require('../models/AuditLog');

exports.syncOffline = async (req, res) => {
  const { syncData, performedBy } = req.body;

  for (const data of syncData) {
    const item = await Item.findById(data.itemId);
    if (item) {
      const oldVal = item.quantity[data.showroom];
      item.quantity[data.showroom] = data.newQuantity;
      await item.save();

      const log = new AuditLog({
        action: 'Offline Sync',
        item: item.itemName,
        performedBy,
        oldValue: oldVal,
        newValue: data.newQuantity
      });
      await log.save();
    }
  }

  res.json({ message: 'Offline data synced successfully' });
};
