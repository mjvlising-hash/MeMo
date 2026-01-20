const User = require("../models/User");

async function updateUser(req, res) {
  try {
    const { id } = req.params;
    const updates = req.body;

    const user = await User.findByIdAndUpdate(
      id,
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    return res.json({
      message: "User updated successfully",
      user: {
        _id: user._id,
        email: user.email,
        name: user.name,
        role: user.role,
        qrCode: user.qrCode,
      },
    });
  } catch (err) {
    console.error("updateUser error:", err);
    return res.status(500).json({ message: "Failed to update user" });
  }
}

async function getUser(req, res) {
  try {
    const { id } = req.params;

    const user = await User.findById(id);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    return res.json({
      user: {
        _id: user._id,
        email: user.email,
        name: user.name,
        role: user.role,
        qrCode: user.qrCode,
      },
    });
  } catch (err) {
    console.error("getUser error:", err);
    return res.status(500).json({ message: "Failed to get user" });
  }
}

async function searchUserByEmail(req, res) {
  try {
    const { email } = req.query;
    
    if (!email) {
      return res.status(400).json({ error: "Email is required" });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() });

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    return res.json({
      user: {
        _id: user._id,
        email: user.email,
        name: user.name,
        role: user.role,
        qrCode: user.qrCode,
      },
    });
  } catch (err) {
    console.error("searchUserByEmail error:", err);
    return res.status(500).json({ error: "Failed to search user" });
  }
}

module.exports = { updateUser, getUser, searchUserByEmail };