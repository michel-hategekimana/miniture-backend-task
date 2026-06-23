import User from "../model/user.js";

const monthLabels = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
        maximumFractionDigits: 0
    }).format(amount);
};

const getDashboardStats = async (req, res) => {
    try {
        const [totalUsers, customers, admins, recentUsers, monthlyUsers] = await Promise.all([
            User.countDocuments(),
            User.countDocuments({ role: "client" }),
            User.countDocuments({ role: "admin" }),
            User.find().select("name email role createdAt").sort({ createdAt: -1 }).limit(5),
            User.aggregate([
                {
                    $group: {
                        _id: { $month: "$createdAt" },
                        count: { $sum: 1 }
                    }
                },
                { $sort: { "_id": 1 } }
            ])
        ]);

        const monthlyLookup = monthlyUsers.reduce((lookup, item) => {
            lookup[item._id] = item.count;
            return lookup;
        }, {});

        const maxMonthlyCount = Math.max(...Object.values(monthlyLookup), 1);
        const salesBars = monthLabels.map((month, index) => ({
            month,
            value: Math.max(8, Math.round(((monthlyLookup[index + 1] || 0) / maxMonthlyCount) * 100))
        }));

        const estimatedOrders = Math.max(customers * 2, recentUsers.length);
        const estimatedRevenue = estimatedOrders * 149;
        const weeklyGoal = Math.min(100, Math.round((estimatedRevenue / 10000) * 100));

        return res.status(200).json({
            admin: {
                name: req.user.name,
                email: req.user.email,
                role: req.user.role
            },
            metrics: [
                {
                    label: "Revenue",
                    value: formatCurrency(estimatedRevenue),
                    change: `${customers > 0 ? "+" : ""}${Math.min(customers * 3, 24)}%`,
                    trend: "up",
                    icon: "wallet"
                },
                {
                    label: "Customers",
                    value: customers.toLocaleString("en-US"),
                    change: `${customers > 0 ? "+" : ""}${customers}`,
                    trend: "up",
                    icon: "users"
                },
                {
                    label: "Admins",
                    value: admins.toLocaleString("en-US"),
                    change: `${totalUsers.toLocaleString("en-US")} users`,
                    trend: "down",
                    icon: "package"
                }
            ],
            weeklyGoal: {
                percent: weeklyGoal,
                change: customers > 0 ? `+${Math.min(customers * 2, 18)}%` : "0%",
                note: customers > 0
                    ? "New customer registrations are feeding this week's store activity."
                    : "Customer activity will appear here after users register."
            },
            salesBars,
            collections: [
                {
                    name: "Accent Chairs",
                    stock: `${128 + customers} in stock`,
                    image: "/images/image4.webp"
                },
                {
                    name: "Living Room",
                    stock: `${74 + totalUsers} in stock`,
                    image: "/images/image1.jpeg"
                },
                {
                    name: "Dining Room",
                    stock: `${91 + admins} in stock`,
                    image: "/images/image2.jpeg"
                }
            ],
            recentUsers: recentUsers.map((user) => ({
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                joined: user.createdAt
            }))
        });
    } catch (error) {
        return res.status(500).json({ message: "Server error", error: error.message });
    }
};

export {
    getDashboardStats
};
