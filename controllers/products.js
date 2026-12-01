const { searchProducts } = require('../services/channel3');

// GET - Retrieve external product information
const getProducts = async (req, res) => {

    const search = typeof req.query.search === 'string'
        ? req.query.search.trim().slice(0, 100)
        : '';

    try {
        let products = [];

        // Retrieve products when a search is submitted
        if (search) {
            products = await searchProducts(search);
        }

        res.render('products', {
            products,
            search,
            error: null
        });

    } catch (err) {
        console.error('Product search failed:', err.message);

        res.status(503).render('products', {
            products: [],
            search,
            error: 'Product information is temporarily unavailable. Please try again later.'
        });
    }
};

module.exports = {
    getProducts
};