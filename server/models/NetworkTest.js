const mongoose = require("mongoose");

const networkTestSchema = new mongoose.Schema(
  {
    device: {
      type: String,
      required: true
    },

    sourceIP: {
      type: String,
      required: true
    },

    destinationIP: {
      type: String,
      required: true
    },

    pingResult: {
      type: String,
      enum: [
        "Successful",
        "Request timed out",
        "Destination host unreachable",
        "Failed"
      ],
      required: true
    },

    description: {
      type: String,
      default: ""
    },

    testedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User"
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model(
  "NetworkTest",
  networkTestSchema
);