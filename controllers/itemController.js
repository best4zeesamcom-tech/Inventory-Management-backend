const Item = require('../models/Item');

// Get all items
exports.getItems = async (req, res) => {
  try {
    const items = await Item.find();
    res.json(items);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch items', error: err.message });
  }
};

// Add new item
exports.addItem = async (req, res) => {
  try {
    const { 
      itemName, 
      category, 
      quantity, 
      showroom, 
      performedBy, 
      role, 
      action, 
      initialPrice,   // ✅ buying price
      soldPrice       // ✅ selling price
    } = req.body;

    console.log("----- Incoming Add Item Data -----");
    console.log("itemName:", itemName);
    console.log("category:", category);
    console.log("quantity:", quantity);
    console.log("showroom:", showroom);
    console.log("performedBy:", performedBy);
    console.log("role:", role);
    console.log("action:", action);
    console.log("initialPrice:", initialPrice);
    console.log("soldPrice:", soldPrice);
    console.log("----------------------------------");

    // Prepare quantity object
    const qty = { showroomA: 0, showroomB: 0 };
    if (showroom === 'A') qty.showroomA = Number(quantity) || 0;
    if (showroom === 'B') qty.showroomB = Number(quantity) || 0;

    // ✅ Require initialPrice
    if (!initialPrice) {
      return res.status(400).json({ message: "initialPrice is required" });
    }

    // ✅ Calculate profit
    let totalQuantity = (qty.showroomA || 0) + (qty.showroomB || 0);
    let totalSoldPrice = (soldPrice || 0) * totalQuantity;
    let totalCost = (initialPrice || 0) * totalQuantity;
    let profit = totalSoldPrice - totalCost;

    // Create item
    const item = new Item({
      itemName,
      category,
      quantity: qty,
      action: action || 'Add',
      performedBy: performedBy || null,
      role: role ? role.toLowerCase() : null, 
      lastUpdated: new Date(),
      initialPrice,
      soldPrice: soldPrice || 0,
      totalSoldPrice,
      profit
    });

    const savedItem = await item.save();
    console.log("✅ Saved Item:", savedItem);

    res.status(201).json({ 
      message: 'Item added successfully', 
      item: savedItem 
    });
  } catch (err) {
    console.error("Add Item Error:", err);
    res.status(500).json({ message: 'Failed to add item', error: err.message });
  }
};

// Update item
exports.updateItem = async (req, res) => {
  try {
    const { quantity, showroom, performedBy, role, action, initialPrice, soldPrice } = req.body;

    const updateData = {
      ...req.body,
      lastUpdated: new Date(),
      action: action || 'Add',
      performedBy: performedBy || null,
    role: role ? role.toLowerCase() : null 
    };

    // ✅ update prices if provided
    if (initialPrice !== undefined) updateData.initialPrice = initialPrice;
    if (soldPrice !== undefined) updateData.soldPrice = soldPrice;

    // ✅ update quantities by showroom
    if (showroom && quantity !== undefined) {
      if (!updateData.quantity) updateData.quantity = { showroomA: 0, showroomB: 0 };
      if (showroom === 'A') updateData.quantity.showroomA = Number(quantity) || 0;
      if (showroom === 'B') updateData.quantity.showroomB = Number(quantity) || 0;
    }

    // ✅ Recalculate profit
    let totalQuantity = 0;
    if (updateData.quantity) {
      totalQuantity = (updateData.quantity.showroomA || 0) + (updateData.quantity.showroomB || 0);
    }
    let totalSoldPrice = (updateData.soldPrice || 0) * totalQuantity;
    let totalCost = (updateData.initialPrice || 0) * totalQuantity;
    let profit = totalSoldPrice - totalCost;

    updateData.totalSoldPrice = totalSoldPrice;
    updateData.profit = profit;

    const updatedItem = await Item.findByIdAndUpdate(req.params.id, updateData, { new: true });
    if (!updatedItem) return res.status(404).json({ message: 'Item not found' });

    res.json(updatedItem);
  } catch (err) {
    res.status(500).json({ message: 'Failed to update item', error: err.message });
  }
};

// Get item by ID
exports.getItemById = async (req, res) => {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) return res.status(404).json({ message: 'Item not found' });
    res.json(item);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch item', error: err.message });
  }
};

// Delete item
exports.deleteItem = async (req, res) => {
  try {
    await Item.findByIdAndDelete(req.params.id);
    res.json({ message: 'Item deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete item', error: err.message });
  }
};

// ✅ New: Get total profit grouped by role
// controllers/itemController.js

// ✅ New: Get total profit grouped by role
exports.getProfitByRole = async (req, res) => {
  try {
    const result = await Item.aggregate([
      {
        $addFields: {
          totalQuantity: {
            $add: [
              { $ifNull: ["$quantity.showroomA", 0] },
              { $ifNull: ["$quantity.showroomB", 0] }
            ]
          }
        }
      },
      {
        $group: {
          _id: { $toLower: "$role" }, // normalize roles
          totalItemsSold: { $sum: "$totalQuantity" },
          totalProfit: { $sum: { $ifNull: ["$profit", 0] } }
        }
      }
    ]);

    const roles = ["admin", "manager", "staff"];
    const roleStats = roles.map((role) => {
      const found = result.find(r => r._id === role);
      return {
        role: role.charAt(0).toUpperCase() + role.slice(1), // Capitalize
        totalProfit: found ? found.totalProfit : 0,
        totalItemsSold: found ? found.totalItemsSold : 0
      };
    });

    res.json(roleStats);
  } catch (err) {
    res.status(500).json({ message: "Failed to calculate stats", error: err.message });
  }
};
