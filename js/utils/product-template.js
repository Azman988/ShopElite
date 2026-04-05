import { products } from '../data/products.js';
import { selector, selectId } from './dom.js';
import { cart, setCart } from '../cart.js';
import { getProductRating } from './product-stars-ratings.js';
import { triggerAlert } from './alert.js';
import { renderAllCartCount } from './cart-count.js';

function priceChecker(p, modfs) {
    const priceCent = (parseInt(p.price) - parseInt(p.dprice)) / 100;

    return p.dprice ? `
        <div class="Product-price text-decoration-line-through text-muted ${modfs}">
            ₦${p.price}
        </div>
        <div class="Product-discount-price text-success fw-bold ${modfs}">
            ₦${p.dprice}
            <sup class="text-danger fw-normal priceCent">-${priceCent}% ${modfs ? 'discount' : ''}</sup>
        </div>` 
        : 
        `<div class="Product-price fw-bold ${modfs}">
            ₦${p.price}
        </div>`
}

function ProductCardComponent(p, source = 'main') {
    // Get average rating and total reviews for display
    const { average, total } = getProductRating(p.id);
    const starCount = Math.round(average);
    const starsHtml = "★".repeat(starCount) + "☆".repeat(5 - starCount);
    // Determine unique container ID based on source (main page vs cart page)
    const containerId = `${source}-btn-container-${p.id}`;
    const productLink = source === 'main' ? `product.html?id=${p.id}` : `product.html?id=${p.id}`;
        
    return `
        <div class="card border-0 shadow-sm overflow-hidden product-container">
            <div class="position-relative product-img-div d-flex align-items-center justify-content-center">
                ${total === 0 ? `<span class="badge pe-none text-black border border-primary position-absolute top-0 start-0 rounded-4 m-2 newtag" style="z-index: 10;">New</span>` : ''}
    
                ${source === 'main' ?  
                `${p.images && p.images.length > 0
                ? `<img src="img/${p.images[0]}" class="card-img-top product-img" alt="${p.name} img">`
                : `<img src="placeholder.jpg" class="card-img-top product-img" alt="Placeholder image">`
                } `
                : 
                `${p.images && p.images.length > 0
                ? `<img src="img/${p.images[0]}" class="card-img-top product-img" alt="${p.name} img">`
                : `<img src="img/placeholder.jpg" class="card-img-top product-img" alt="Placeholder image">`
                }`}

                <div class="product-preview-container h-100 w-100 top-0 left-0 position-absolute bg-dark bg-opacity-50 opacity-0 rounded-1">
                    <div class="d-flex align-items-end justify-content-end w-100 h-100 text-decoration-none preview" data-product-id="${p.id}">
                        <button class="border-0 m-2 text-black py-1 px-2 rounded-5 preview-btn">
                            Preview <i class="fa-solid fa-eye"></i>
                        </button>
                    </div>
                </div>
            </div>
            <div class="card-body d-flex flex-column justify-content-between my_card_body position-relative">
                <h4 class="product-name mb-1">${p.name}</h4>
                <p class="product-description m-0">${p.desc}</p>

                <a href="${productLink}" class="view-details stretched-link text-decoration-none text-dark"></a>

                <div class="ratings d-flex align-items-center gap-1 my-1">
                    <div class="stars fs-3 text-warning">${starsHtml}</div>
                    <div class="reviews-text mt-1">${total > 0 ? `${total} review(s)`:'no review yet'}</div>
                </div>
                <div class="d-flex align-items-end gap-1 mb-2"> 
                    ${priceChecker(p)}
                </div>
                <div class="d-flex justify-content-between align-items-center gap-1">
                    <div class="flex-fill text-center" id="${containerId}">
                        ${getButtonHTML(p.id, true)}
                    </div>
                    <button class="btn px-1 rounded-5 position-relative z-3 buy-now-btn ${source === 'cart' ? 'd-none' : ''}" data-id="${p.id}">
                        Buy
                    </button>
                </div>
            </div>
        </div>
        `;
};

    // --- PRODUCT DETAILS/MODAL HTML GENERATOR ---
function generateProductComponent(p, mode = 'modal', productLink) {
    const { average, total } = getProductRating(p.id);
    const starCount = Math.round(average);
    const starsHtml = "★".repeat(starCount) + "☆".repeat(5 - starCount);

    // Unique ID for this specific slider instance
    const sliderId = `${mode}-slider-${p.id}`;
    // Unique container ID for the Add to Cart button(s)
    const containerId = `${mode}-btn-container-${p.id}`;

    let isAvailable = p.stock > 5;
    let lowStock = p.stock <= 5 && p.stock > 0;
    const statusColor = isAvailable ? 'text-success' : lowStock ? 'text-warning' : 'text-danger';
    const statusText = isAvailable ? 'In Stock!' : lowStock ? `Low Stock: Only ${p.stock} left!` : 'Out of Stock!';

    return `
        <div class="row g-0 ${mode === 'page' ? 'container-fluid pb-5 w-100' : 'modal-container'}" id="product-root-${p.id}">
            <!-- LEFT: Swipeable Image Section -->
            <div class="col-md-6 bg-light rounded-5 p-4">
                <div class="position-relative overflow-hidden w-100 slider-container image-container" style="aspect-ratio: 1/1;" id="${sliderId}">
                    <div class="d-flex py-4 slider-track h-100">
                        ${p.images.map(src => `<img src=${mode === 'cartModal' ? `img/${src}` : `img/${src}`} class="w-100 h-100 flex-shrink-0 object-fit-contain slide-img">`).join('')}
                    </div>
                    ${p.images.length > 1 && p.colors.length > 1 ? `<button class="slide-nav start-0 prev" onclick="moveSlide('${sliderId}', -1, ${p.images.length})">❮</button>
                    <button class="slide-nav end-0 next" onclick="moveSlide('${sliderId}', 1, ${p.images.length})">❯</button>` : ''}
                    
                </div>
                <div id="thumbContainer" class="d-flex justify-content-center gap-2 p-3 thumb-row">
                    ${p.images.map((img, i) => `<img src=${mode === 'cartModal' ? `img/${img}` : `img/${img}`} class="img-thumbnail thumb-${sliderId}" style="width:50px; cursor:pointer;" onclick="syncGallery('${sliderId}', ${i})">`).join('')}
                </div>
            </div>

            <!-- RIGHT: Details Section -->
            <div class="col-md-6 p-4 d-flex flex-column justify-content-between position-relative">
                <div id="m-category" class="text-uppercase text-muted small fw-bold pe-none">${p.category.join(' | ')}</div>
                
                ${total < 1 ? `<span class="badge pe-none bg-light text-dark border border-primary position-absolute top-3 end-0 m-2">New</span>` : ''}

                <h2 id="m-title" class="fs-4 mt-4 fw-bold">${p.name}</h2>
                <p id="m-desc" class="text-secondary small mb-2">${p.desc}</p>

                <div class="ratings d-flex align-items-center mb-2">
                    <div class="stars fs-1 pe-none text-warning me-1">${starsHtml}</div>
                    ${total > 0 ? `<div class="reviews-text fs-6 mt-2 fw-bold"> ${total}
                        ${mode === 'modal' || mode === 'cartModal' ? `
                            <a href="${productLink}#product-reviews" class="text-decoration-none fs-6 fw-normal">review(s)</a>` : '<a href="#product-reviews" class="text-decoration-none fs-6 fw-normal">review(s)</a>'
                        }
                    </div>` : '<div class="mt-1 pe-none">No reviews yet</div>'}
                </div>

                <div class="d-flex align-items-center gap-1 mb-3"> 
                    ${priceChecker(p, 'fs-4')}
                </div>
                <div class="${statusColor} small fw-bold">${statusText}</div>

                ${p.category.map(categ => {
                    if (categ.toLowerCase() === 'clothing' || categ.toLowerCase() === 'footwear') {
                       return `
                        <div id="sizeSection" class="my-3">
                            <label class="form-label small fw-bold">Select Size</label>
                            <div id="sizeBox" class="d-flex gap-2 flex-wrap">
                                ${p.sizes.map(s => `<button class="btn btn-sm pill size-pill px-3" onclick="selectVariant(this)">${s}</button>`).join('')}
                            </div>
                        </div>`
                    }    
                })}

                <div class="mb-4">
                    <label class="form-label small fw-bold">Select Color</label>
                    <div id="colorBox" class="d-flex gap-2 flex-wrap colorBox">
                        ${p.colors.map(c => 
                            `<button class="btn btn-sm pill color-pill px-3" onclick=" selectVariant(this, 'color', ${c.imgIndex}, '${sliderId}')">${c.name}</button>`).join('')
                        }
                    </div>
                </div>

                <!-- ADD TO CART / QUICK PURCHASE -->
                <div class="d-flex justify-content-between align-items-center gap-2">
                    <div class="flex-fill w-100" id="${containerId}">
                        ${getButtonHTML(p.id, false)}
                    </div>
                    <button class="btn w-100 rounded-pill py-2 buy-now-btn ${mode === 'cartModal' ? 'd-none' : ''}" data-id=${p.id} id=${mode === 'modal' ? 'modal-buy-btn' : 'page-buy-btn'}>Buy now</button>
                </div>

                ${mode === 'modal' || mode === 'cartModal' ? `<div class="text-center text-black mt-4 fw-light">Explore full <a href="${productLink}">details...</a></div>`:''}
            </div>
        </div>
    `;
}

// --- ADD TO CART BTN CHANGER ---
function getButtonHTML(id, isGrid = true) {
    let updatedCart = [...cart];
    const inCart = updatedCart.find(item => item.id === id);
    const btnClass = isGrid ? 'btn-add-grid' : 'btn-add-modal';

    const statusLayer = `
        <div class="pop-layer added-pop bg-success mx-auto">
            ✓ Added
        </div>
        <div class="pop-layer removed-pop bg-danger mx-auto">
            ✕ Removed
        </div>
    `
    if (inCart) {
        return `
            <div class="cart-btn-stage is-expanded">
                <div class="stepper-ui d-flex align-items-center justify-content-between rounded-5  position-relative">
                    <button class="btn btn-qty-minus rounded-start-5 qty-btn" data-id="${id}">&darr;</button>

                    <div class="qty-viewport">
                        <span class="qty-num fw-bold current-qty" data-id="${id}">${inCart ? inCart.qty : 1}</span>
                    </div>

                    <button class="btn btn-qty-plus rounded-end-5 qty-btn" data-id="${id}">&uarr;</button>
                </div>
                ${statusLayer}
            </div>
        `;
    } else {
        return `
            <!-- ADD TO CART LAYER -->
            <div class="cart-btn-stage" id="stage-${id}">
                <button class="btn add-2-cart-btn rounded-5 w-100 ${btnClass} text-wrap flex-fill p-1 main-btn" data-id="${id}">
                    Add to Cart
                </button>
                ${statusLayer}
            </div>
        `;
    }
    
}
// --- HANDLE ADD TO CART ---
function addToCart(productId, delta, isFromGrid = true) {
    // 1. Find the product details from your products
    const p = products.find(p => p.id === productId);
    if (!p) return;

    // --- 1. DETERMINE SELECTION ---
    let selectedColor;
    let selectedSize;
    let variantImage;

    if (isFromGrid) {
        // GRID LOGIC: Always take the first available data
        if (p.colors && p.colors.length > 0) {
            selectedColor = p.colors[0].name;
            variantImage = p.images[p.colors[0].imgIndex || 0];
        }
        if (p.sizes !== undefined && String(p.category).toLowerCase() === 'clothing' && p.sizes.length > 0) {
            selectedSize = p.sizes[1];
        }
    } else {
        // MODAL LOGIC: Look at the active pills
        const activeSizeBtn = selector('#sizeBox .pill.active');
        const colorBox  = selectId('colorBox');
        const activeColorBtn = colorBox?.querySelector('.pill.active');

        // Color & Image Sync
        if (activeColorBtn) {
            selectedColor = activeColorBtn.innerText;
            const colorData = p.colors.find(c => c.name === selectedColor);
            if (colorData) variantImage = p.images[colorData.imgIndex];
        } else {
            // Fallback if modal is open but no color clicked yet
            selectedColor = p.colors[0].name;
            variantImage = p.images[p.colors[0].imgIndex || 0];
        }

        // Size Sync
        if (activeSizeBtn) {
            selectedSize = activeSizeBtn.innerText;
        } else {
            selectedSize = p.sizes[0];
        }
    }
    
    let updatedCart = [...cart];

    const existing = updatedCart.find(i => i.id === productId);
    if (existing > -1) {
        existing.qty += delta;

        // Remove if qty hits 0
        if (existing.qty <= 0) {
            updatedCart.splice(existing, 1);
        }
    } else if (delta > 0) {
        updatedCart.push({ 
            id: p.id, 
            img: variantImage,
            size: selectedSize, 
            color: selectedColor, 
            qty: 1 
        });
    }

    let checkedIds = JSON.parse(localStorage.getItem('checkedItems')) || [];
    if (!checkedIds.includes(productId)) {
        checkedIds.push(productId);
        localStorage.setItem('checkedItems', JSON.stringify(checkedIds));
    }

    setCart(updatedCart);
    syncAllButtons(productId, delta > 0 ? 'up' : 'down', existing ? (existing.qty <= 0 ? 'removed' : 'updated') : 'added');
    renderAllCartCount();
};
// --- HANDLE ITEM QTY UPDATING ---
function updateQty(id, delta) {
    let updatedCart = [...cart]
    const item = updatedCart.find(i => i.id === id);

    if (item.qty === 1 && delta < 0) {
        syncAllButtons(id, 'down', 'removed');

        // --- WAIT FOR ANIMATION TO FINISH ---
        setTimeout(() => {
            updatedCart = updatedCart.filter(i => i.id !== id); 
            setCart(updatedCart);

            if (typeof renderCartHtml === 'function') renderCartHtml();
            syncAllButtons(id);
            if (typeof renderAllCartCount === 'function') renderAllCartCount();
        }, 850); 
    } else {
        // Normal increment/decrement
        item.qty += delta;
        syncAllButtons(id, delta > 0 ? 'up' : 'down');
        setCart(updatedCart);

        if (typeof renderCartHtml === 'function') renderCartHtml();
        if (typeof renderAllCartCount === 'function') renderAllCartCount();
    }


    if (item.qty === 0) {
        triggerAlert('⚠️ Item removed from Cart!')
    }
};
// --- SYNC ADD CART BTN SWAP ---
function syncAllButtons(id, direction = 'up', status = null) {
    const sources = [
        { id: `main-btn-container-${id}`, isGrid: true },
        { id: `cart-btn-container-${id}`, isGrid: true },
        { id: `modal-btn-container-${id}`, isGrid: false },
        { id: `page-btn-container-${id}`, isGrid: false },
        { id: `cartModal-btn-container-${id}`, isGrid: false }
    ];

    sources.forEach(source => {
        const container = document.getElementById(source.id);
        if (!container) return;

        if (status) {
            const popLayer = container.querySelector(`.${status}-pop`);
            if (popLayer) {
                popLayer.classList.add('active-pop');
                
                setTimeout(() => {
                    // FIX: Pass source.isGrid so the modal btn doesnt affect the grid btn state and vice versa
                    container.innerHTML = getButtonHTML(id, source.isGrid);
                    if (status === 'added') applyScroll(container, direction);
                    if (source.id.includes('cart')) {
                        updateCartUI();
                    }
                }, 850);
            } else {
                container.innerHTML = getButtonHTML(id, source.isGrid);
            }
        } else {
            container.innerHTML = getButtonHTML(id, source.isGrid);
            applyScroll(container, direction);
            if (source.id.includes('cart')) {
                updateCartUI();
            }
        }  
    });
};
// --- Quantity updt number scroll effect function ---
function applyScroll(container, dir) {
    const num = container.querySelector('.qty-num');
    if (num) {
        num.classList.remove('scroll-up', 'scroll-down');
        void num.offsetWidth; // Force CSS reflow
        num.classList.add(dir === 'up' ? 'scroll-up' : 'scroll-down');
    }
}
// --- Buy now btn logic ---
function buyNow(id, form) {
    // Find the product details from your products
    const p = products.find(p => p.id === id);
    if (!p) return;

    // --- DETERMINE SELECTION ---
    let selectedColor;
    let selectedSize;
    let variantImage;
    if (form === 'main') {
        // GRID LOGIC: Always take the first available data
        if (p.colors && p.colors.length > 0) {
            selectedColor = p.colors[0].name;
            variantImage = p.images[p.colors[0].imgIndex || 0];
        }
        if (p.sizes !== undefined && String(p.category).toLowerCase() === 'clothing' && p.sizes.length > 0) {
            selectedSize = p.sizes[1];
        }
    } else if (form === 'modal' || form === 'page') {
        // active pills
        const activeSizeBtn = selector('#sizeBox .pill.active');
        const colorBox  = selectId('colorBox');
        const activeColorBtn = colorBox?.querySelector('.pill.active');

        // Color & Image Sync
        if (activeColorBtn) {
            selectedColor = activeColorBtn.innerText;
            const colorData = p.colors.find(c => c.name === selectedColor);
            if (colorData) variantImage = p.images[colorData.imgIndex];
        } else {
            // Fallback if modal is open but no color clicked
            selectedColor = p.colors[0].name;
            variantImage = p.images[p.colors[0].imgIndex || 0];
        }
        // Size Sync
        if (activeSizeBtn) {
            selectedSize = activeSizeBtn.innerText;
        } else {
            selectedSize = p.sizes[0];
        }
    }

    const item = [];
    item.push({
        id: p.id,
        img: variantImage,
        name: p.name,
        price: p.price,
        dprice: p.dprice,
        size: selectedSize, 
        color: selectedColor,
        qty: 1
    })
    // saved item in storage for re render on checkout page  
    localStorage.setItem('buyNowItem', JSON.stringify(item));

    
    // Redirect to the checkout page
    window.location.href = 'checkout.html';
}

    //--- MODAL/PRODUCT page FUNCTIONS ---
// 1. Move Slider (Arrows)
window.moveSlide = (sliderId, direction, total) => {
    const container = document.getElementById(sliderId);
    // Use a data-attribute to keep track of the current index locally
    let currentIndex = parseInt(container.getAttribute('data-index') || 0);
    
    currentIndex = (currentIndex + direction + total) % total;
    syncGallery(sliderId, currentIndex);
};
// 2. Sync Gallery (Pills, Thumbs, and Arrows all call this)
window.syncGallery = (sliderId, index) => {
    const container = document.getElementById(sliderId);
    const track = container.querySelector('.slider-track');
    
    // Move the images
    track.style.transform = `translateX(-${index * 100}%)`;
    
    // Save current index to the container
    container.setAttribute('data-index', index);

    // Update Thumbnail Borders
    const thumbs = document.querySelectorAll(`.thumb-${sliderId}`);
    thumbs.forEach((t, i) => {
        t.style.border = (i === index) ? "2px solid black" : "2px solid transparent";
    });
};
// 3. Select Variant (Modified to include sliderId)
window.selectVariant = (btn, type, imgIndex, sliderId) => {
    // Visual Toggle for Pills
    btn.parentElement.querySelectorAll('.pill').forEach(p => p.classList.remove('active'));
    btn.classList.add('active');

    // IMPACT IMAGE: If it's a color pill, move the slider
    if (type === 'color' && imgIndex !== null && typeof window.syncGallery === 'function') {
        syncGallery(sliderId, imgIndex);
    }
};
// --- MOBILE SWIPE LOGIC ---
let touchStartX = 0;
document.addEventListener('touchstart', e => {
    const container = e.target.closest('.slider-container');
    if (container) touchStartX = e.changedTouches[0].screenX;
});
document.addEventListener('touchend', e => {
    const container = e.target.closest('.slider-container');
    if (!container) return;

    const touchEndX = e.changedTouches[0].screenX;
    const total = container.querySelectorAll('.slide-img').length;
    
    if (touchStartX - touchEndX > 50) moveSlide(container.id, 1, total); // Swipe Left -> Next
    if (touchStartX - touchEndX < -50) moveSlide(container.id, -1, total); // Swipe Right -> Prev
});

export { ProductCardComponent, generateProductComponent, priceChecker, addToCart, updateQty, syncAllButtons, buyNow };

