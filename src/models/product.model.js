import mongoose from "mongoose";

const productSchema = new mongoose.Schema({
  name: {
    type: String,   
    required: true,
  },
  description: {
    type:String,
  },
  image:{
    type: String,
    required: true,
  },
  price: {
    type: Number,
    required: true,
    min: 1,
  },
  quantity: {
    type: Number, 
    min:0,
    default:0,
  },
  manufacturedDate: {
    type: Date,
    // required: true,
},
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  isDeleted: {
    type: Boolean,
    default: false,
  },
}, { timestamps: true });   
const Product = mongoose.model("Product", productSchema);
export default Product; 
  