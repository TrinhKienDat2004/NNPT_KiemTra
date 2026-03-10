const User = require("../models/User");
const Role = require("../models/Role");

exports.createUser = async (req, res) => {
  try {
    if (req.body.role) {
      const roleExists = await Role.exists({
        _id: req.body.role,
        isDeleted: false,
      });
      if (!roleExists) {
        return res.status(400).json({ message: "Role không hợp lệ" });
      }
    }
    const user = new User(req.body);
    await user.save();
    res.status(201).json(user);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

exports.getAllUsers = async (req, res) => {
  try {
    const { username } = req.query;
    let filter = { isDeleted: false };
    if (username) {
      filter.username = { $regex: username, $options: "i" };
    }
    const users = await User.find(filter).populate({
      path: "role",
      match: { isDeleted: false },
    });
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getUserById = async (req, res) => {
  try {
    const user = await User.findOne({
      _id: req.params.id,
      isDeleted: false,
    }).populate({
      path: "role",
      match: { isDeleted: false },
    });
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json(user);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.updateUser = async (req, res) => {
  try {
    const allowed = [
      "password",
      "fullName",
      "avatarUrl",
      "status",
      "role",
      "loginCount",
      "email",
      "username",
    ];
    const data = {};
    Object.keys(req.body).forEach((k) => {
      if (allowed.includes(k)) data[k] = req.body[k];
    });

    if (data.role) {
      const roleExists = await Role.exists({
        _id: data.role,
        isDeleted: false,
      });
      if (!roleExists) {
        return res.status(400).json({ message: "Role không hợp lệ" });
      }
    }

    const user = await User.findOneAndUpdate(
      { _id: req.params.id, isDeleted: false },
      data,
      { new: true },
    );
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json(user);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

exports.softDeleteUser = async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { isDeleted: true },
      { new: true },
    );
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json({ message: "User soft-deleted" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.enableUser = async (req, res) => {
  try {
    const { email, username } = req.body;
    if (!email || !username)
      return res.status(400).json({ message: "Cần gửi email và username" });
    const user = await User.findOne({ email, username, isDeleted: false });
    if (!user)
      return res
        .status(404)
        .json({ message: "Không tìm thấy user với thông tin cung cấp" });
    user.status = true;
    await user.save();
    res.json({ message: "User enabled", user });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.disableUser = async (req, res) => {
  try {
    const { email, username } = req.body;
    if (!email || !username)
      return res.status(400).json({ message: "Cần gửi email và username" });
    const user = await User.findOne({ email, username, isDeleted: false });
    if (!user)
      return res
        .status(404)
        .json({ message: "Không tìm thấy user với thông tin cung cấp" });
    user.status = false;
    await user.save();
    res.json({ message: "User disabled", user });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getUsersByRole = async (req, res) => {
  try {
    const roleId = req.params.id;
    const role = await Role.findOne({ _id: roleId, isDeleted: false });
    if (!role) return res.status(404).json({ message: "Role không tồn tại" });
    const users = await User.find({ role: roleId, isDeleted: false }).populate({
      path: "role",
      match: { isDeleted: false },
    });
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
