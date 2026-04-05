import { products } from "./data/products.js";
import { cart } from "./cart.js";
import { selector, selectorAll, selectId } from "./utils/dom.js";
import { generateProductComponent, addToCart, updateQty, buyNow } from "./utils/product-template.js";

// Get product id from url
const urlParams = new URLSearchParams(window.location.search);
const productId = urlParams.get('id');

// --- PRODUCT DETAILS RENDER ---
function renderProductDetails() {
    // render product html
    if (productId) {
        const product = products.find(p => p.id === productId);

        if (!product) {
            console.error('Product not found');
            return;
        }

        const productDetailsContainer = selector('.product-details');
        if (!productDetailsContainer) return;

        productDetailsContainer.innerHTML = generateProductComponent(product, 'page');
    }
    // --- ADD TO CART/BUY BTN ---
    selectId('product-details').addEventListener('click', (e) => {
        const target = e.target;
        const id = target.dataset.id;

        const addToCartBtn = target.classList.contains('btn-add-modal')
        if (addToCartBtn) {
            addToCart(id, 1, false);
        }
        // Quantity Toggle (+ / -)
        if (target.classList.contains('btn-qty-plus')) updateQty(id, 1);
        if (target.classList.contains('btn-qty-minus')) updateQty(id, -1);
        // buy now now
        if (target.classList.contains('buy-now-btn')) {
            selectId('page-buy-btn').innerHTML = 'processing...';

            setTimeout(() => {
                buyNow(id, 'page')
            }, 600)
        }
    })
    // Load Existing Reviews for this product
    displayReviews();
}
// --- REVIEW LOGIC ---
function displayReviews() {
    const allReviews = JSON.parse(localStorage.getItem('productReviews')) || {};
    const reviews = allReviews[productId] || [];
    const isVerified = cart.some(item => item.productId === productId);
    
    const container = document.getElementById('review-list');
    container.innerHTML = reviews.map(r => {
        // Create the star string (e.g., "★★★☆☆")
        const stars = "★".repeat(r.rating) + "☆".repeat(5 - r.rating);
        
        return `
            <div class="container-fluid review-card">
                <div class="review-header text-capitalize fw-bold">
                    ${r.user}
                    <span class="verified-badge">Verified</span>
                </div>
                <div class="review-stars fs-3 text-warning">${stars}</div>
                <p>${r.text}</p>
            </div>
    `}).join('') || "<p class='pe-none text-center'>No reviews yet.</p>";
}

function initReviewSection() {
    const reviewForm = selectId('review-form');
    const lockMessage = selectId('review-lock-msg');

    // 1. Check if the product has been added to the cart at least once
    const hasPurchased = cart.some(item => item.id == productId);

    if (hasPurchased) {
        reviewForm.style.display = 'block';
        lockMessage.style.display = 'none';
    } else {
        reviewForm.style.display = 'none';
        lockMessage.style.display = 'block';
    }
  
    // Logic to handle selecting stars in the form
    selectorAll('.star-rating-input .star').forEach(star => {
        star.addEventListener('click', () => {
            const value = this.getAttribute('data-value');
            selectId('selected-rating').value = value;
            
            // Update visual state
            selectorAll('.star-rating-input .star').forEach(s => {
                s.classList.toggle('active', s.getAttribute('data-value') <= value);
            });
        });
    });

    selectId('review-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const submitBtn = e.target.querySelector('button[type="submit"]');

        // Disable the button instantly to prevent double-clicks
        submitBtn.disabled = true;
        submitBtn.innerText = "Posting...";

        // Find the radio button that the user actually clicked
        const selectedRadio = document.querySelector('input[name="rating"]:checked');
        
        // If nothing is selected, default to 2 stars
        const ratingValue = selectedRadio ? parseInt(selectedRadio.value) : 2;

        const user = selectId('rev-user').value;
        const text = selectId('rev-text').value;

        const allReviews = JSON.parse(localStorage.getItem('productReviews')) || {};
        if (!allReviews[productId]) allReviews[productId] = [];

        allReviews[productId].push({ user, text, rating: ratingValue });
        localStorage.setItem('productReviews', JSON.stringify(allReviews));

        // 3. Re-enable the button after 2.5 seconds (matching the alert duration)
        setTimeout(() => {
            submitBtn.disabled = false;
            submitBtn.innerText = "Post Review";
        }, 2500);
        
        e.target.reset();
        displayReviews();
    });

}

// --- MAIN EXECUTION ---
window.addEventListener('load', () => {
    renderProductDetails();
    initReviewSection();
})

