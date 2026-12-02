const mongoose = require("mongoose");

const vlanSchema = new mongoose.Schema(
  {
    vlanId: {
      type: Number,
      required: true,
      unique: true,
    },

    name: {
      type: String,
      required: true,
    },

    network: {
      type: String,
      required: true,
    },

    gateway: {
      type: String,
      required: true,
    },

    purpose: {
      type: String,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("VLAN", vlanSchema);