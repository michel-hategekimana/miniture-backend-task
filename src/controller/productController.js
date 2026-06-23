import Product from "../model/product.js";

const starterProducts = [
    {
        name: "Ana Grey Dining Chair",
        category: "Dining Chair",
        price: 299.99,
        stock: 24,
        rating: 5,
        image: "https://images.unsplash.com/photo-1503602642458-232111445657?auto=format&fit=crop&w=700&q=80"
    },
    {
        name: "Natural Wood Dining Chair",
        category: "Dining Chair",
        price: 299.99,
        stock: 18,
        image: "https://images.unsplash.com/photo-1519947486511-46149fa0a254?auto=format&fit=crop&w=700&q=80"
    },
    {
        name: "Paolo Black Wood Dining Chair",
        category: "Dining Chair",
        price: 139.99,
        stock: 31,
        rating: 5,
        image: "https://images.unsplash.com/photo-1592078615290-033ee584e267?auto=format&fit=crop&w=700&q=80"
    },
    {
        name: "Curved Back Dining Chair",
        category: "Dining Chair",
        price: 129.99,
        oldPrice: 150.99,
        stock: 12,
        badge: "Save 19%",
        image: "https://images.unsplash.com/photo-1517705008128-361805f42e86?auto=format&fit=crop&w=700&q=80"
    },
    {
        name: "Axis 2-Seat Sofa",
        category: "Living Room",
        price: 239.99,
        stock: 15,
        rating: 5,
        image: "https://images.unsplash.com/photo-1540574163026-643ea20ade25?auto=format&fit=crop&w=700&q=80"
    },
    {
        name: "Muirfield Sculptural Metal Accent Chair",
        category: "Accent Chairs",
        price: 299.99,
        stock: 9,
        image: "https://images.unsplash.com/photo-1549497538-303791108f95?auto=format&fit=crop&w=700&q=80"
    },
    {
        name: "Wells Renew Vegan Leather Chair",
        category: "Accent Chairs",
        price: 299.99,
        stock: 16,
        image: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=700&q=80"
    },
    {
        name: "Polly Sand Brown Accent Chair",
        category: "Accent Chairs",
        price: 439.99,
        stock: 7,
        image: "https://images.unsplash.com/photo-1506439773649-6e0eb8cfb237?auto=format&fit=crop&w=800&q=80"
    }
];

const ensureStarterProducts = async () => {
    const productCount = await Product.countDocuments();

    if (productCount === 0) {
        await Product.insertMany(starterProducts);
    }
};

const getProducts = async (req, res) => {
    try {
        await ensureStarterProducts();

        const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
        const limit = Math.max(parseInt(req.query.limit, 10) || 10, 1);
        const skip = (page - 1) * limit;

        const totalCount = await Product.countDocuments();
        const totalPages = Math.max(Math.ceil(totalCount / limit), 1);
        const normalizedPage = Math.min(page, totalPages);

        const products = await Product.find()
            .sort({ createdAt: -1 })
            .skip((normalizedPage - 1) * limit)
            .limit(limit);

        return res.status(200).json({
            count: products.length,
            totalCount,
            totalPages,
            page: normalizedPage,
            limit,
            products
        });
    } catch (error) {
        return res.status(500).json({ message: "Server error", error: error.message });
    }
};

const createProduct = async (req, res) => {
    try {
        // support both application/json and multipart/form-data (with optional file)
        const body = req.body || {};
        let { name, category, price, oldPrice, stock, rating, badge, image, status } = body;

        if (req.file) {
            const serverUrl = process.env.SERVER_URL || `http://localhost:${process.env.PORT || 5000}`;
            image = `${serverUrl}/uploads/${req.file.filename}`;
        }

        // parse numeric fields when they come as strings from form-data
        price = price !== undefined && price !== null && price !== "" ? parseFloat(price) : undefined;
        oldPrice = oldPrice !== undefined && oldPrice !== null && oldPrice !== "" ? parseFloat(oldPrice) : null;
        stock = stock !== undefined && stock !== null && stock !== "" ? parseInt(stock, 10) : undefined;
        rating = rating !== undefined && rating !== null && rating !== "" ? parseFloat(rating) : null;

        const product = await Product.create({
            name,
            category,
            price,
            oldPrice: oldPrice || null,
            stock,
            rating: rating || null,
            badge,
            image,
            status
        });

        return res.status(201).json({
            message: "Product created successfully",
            product
        });
    } catch (error) {
        return res.status(500).json({ message: "Server error", error: error.message });
    }
};

const updateProduct = async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);

        if (!product) {
            return res.status(404).json({ message: "Product not found" });
        }

        // If an image file was uploaded, set the image URL
        if (req.file) {
            const serverUrl = process.env.SERVER_URL || `http://localhost:${process.env.PORT || 5000}`;
            product.image = `${serverUrl}/uploads/${req.file.filename}`;
        }

        const fields = ["name", "category", "price", "oldPrice", "stock", "rating", "badge", "image", "status"];

        fields.forEach((field) => {
            if (req.body && req.body[field] !== undefined) {
                // coerce numeric fields when necessary
                if (field === 'price' || field === 'oldPrice' || field === 'rating') {
                    const val = req.body[field];
                    product[field] = val === "" || val === undefined ? null : (field === 'rating' ? parseFloat(val) : parseFloat(val));
                } else if (field === 'stock') {
                    const val = req.body[field];
                    product[field] = val === "" || val === undefined ? null : parseInt(val, 10);
                } else if (field !== 'image') {
                    product[field] = req.body[field];
                }
            }
        });

        const updatedProduct = await product.save();

        return res.status(200).json({
            message: "Product updated successfully",
            product: updatedProduct
        });
    } catch (error) {
        return res.status(500).json({ message: "Server error", error: error.message });
    }
};

const deleteProduct = async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);

        if (!product) {
            return res.status(404).json({ message: "Product not found" });
        }

        await product.deleteOne();

        return res.status(200).json({
            message: "Product deleted successfully",
            id: req.params.id
        });
    } catch (error) {
        return res.status(500).json({ message: "Server error", error: error.message });
    }
};

export {
    getProducts,
    createProduct,
    updateProduct,
    deleteProduct
};
