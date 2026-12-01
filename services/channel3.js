// Retrieve product information from Channel3
const searchProducts = async (search) => {

    if (!process.env.CHANNEL3_API_KEY) {
        throw new Error('Channel3 API key is missing.');
    }

    const response = await fetch(
        'https://api.trychannel3.com/v1/search',
        {
            method: 'POST',
            headers: {
                'x-api-key': process.env.CHANNEL3_API_KEY,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                query: `baby and infant essentials ${search}`,
                limit: 12,
                config: {
                    country: 'US',
                    language: 'en',
                    currency: 'USD'
                }
            }),
            signal: AbortSignal.timeout(15000)
        }
    );

    if (!response.ok) {
        throw new Error(`Channel3 API error: ${response.status}`);
    }

    const data = await response.json();

    if (!Array.isArray(data.products)) {
        throw new Error('Invalid product response.');
    }

    // Format product information for Little Village
    return data.products.map(product => {

        const mainImage = product.images?.find(
            image => image.is_main_image
        ) || product.images?.[0];

        return {
            externalId: product.id,
            name: product.title,
            brand: product.brands?.[0]?.name || 'Unknown',
            description: product.description || '',
            category: product.category?.title || 'Not Specified',
            image: mainImage?.url || '',
            materials: product.materials || [],
            features: product.key_features || [],
            attributes: product.structured_attributes || {},
            ageRange: product.structured_attributes?.['infant-age-group']
                ?.join(', ') || product.age || 'Not Specified',
            source: 'Channel3'
        };
    });
};

module.exports = {
    searchProducts
};