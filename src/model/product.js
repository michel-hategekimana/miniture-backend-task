import mongoose from "mongoose";

const ProductSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, "Product name is required"],
            trim: true
        },
        category: {
            type: String,
            required: [true, "Category is required"],
            trim: true
        },
        price: {
            type: Number,
            required: [true, "Price is required"],
            min: [0, "Price cannot be negative"]
        },
        oldPrice: {
            type: Number,
            default: null,
            min: [0, "Old price cannot be negative"]
        },
        stock: {
            type: Number,
            default: 0,
            min: [0, "Stock cannot be negative"]
        },
        rating: {
            type: Number,
            default: null,
            min: 0,
            max: 5
        },
        badge: {
            type: String,
            default: ""
        },
        image: {
            type: String,
            required: [true, "Product image is required"]
        },
        status: {
            type: String,
            enum: ["active", "draft", "archived"],
            default: "active"
        }
    },
    { timestamps: true }
);

const Product = mongoose.model("Product", ProductSchema);
export default Product;
