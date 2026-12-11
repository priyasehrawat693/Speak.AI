const userModel = require("../model/auth.model");

async function getProfile(req, res) {
  try {
    const user = await userModel.findById(req.user.id)
      .select("username email");

    if (!user) {
      return res.status(404).json({
        message: "User not found"
      });
    }

    return res.status(200).json({
      message: "Profile fetched successfully",
      user
    });

  } catch (error) {
    console.error("Profile error:", error);

    return res.status(500).json({
      message: "Error fetching profile"
    });
  }
}

module.exports = { getProfile };