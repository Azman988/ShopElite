export function getProductRating(productId) {
    const allReviews = JSON.parse(localStorage.getItem('productReviews')) || {};
    const reviews = allReviews[productId] || [];

    if (reviews.length === 0) {
        return { average: 0, total: 0 }; // Initial state if no reviews yet
    }

    // Sum all numeric ratings
    const totalSum = reviews.reduce((sum, r) => sum + parseInt(r.rating), 0);
    const average = totalSum / reviews.length;

    return {
        average: Math.round(average * 10) / 10, // Round to 1 decimal place
        total: reviews.length
    };
}
