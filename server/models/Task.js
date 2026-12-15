
const mongoose = require("mongoose");


const taskSchema = new mongoose.Schema(
  {
   
    title: {
      type: String,
      required: true,
      trim: true,
    },

    // Customer ID
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Customer",
      required: true,
    },

   
    starts: {
      user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
      },

      date: {
        type: Date,
        required: true,
        default: Date.now,
      },
    },

   
    ends: {
      user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        default: null,
      },

      date: {
        type: Date,
        default: null,
      },
    },

    // List of Task Items
    items: {
      type: [
        {
          type: String,
          trim: true,
        },
      ],
      default: [],
    },

   
    price: {
      type: Number,
      required: true,
      min: 0,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);


const Task = mongoose.model("Task", taskSchema);

module.exports = Task;
