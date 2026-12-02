const mongoose = require("mongoose");

const configTemplateSchema = new mongoose.Schema(
  {
    deviceName: {
      type: String,
      required: true,
      unique: true,
    },

    configText: {
      type: String,
      required: true,
    },

    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("ConfigTemplate", configTemplateSchema);