import { selector, selectorAll, selectId } from './utils/dom.js';
import { products } from './data/products.js' 
import { shuffledProducts } from './utils/shuffle.js';
import { ProductCardComponent, generateProductComponent, priceChecker, addToCart, updateQty, syncAllButtons, buyNow } from './utils/product-template.js';
import { renderAllCartCount } from './utils/cart-count.js';
import { triggerAlert } from './utils/alert.js';
import { cart, setCart } from './cart.js' 

function dotMenu() {
    const btn = selectId('dotsMenuBtn');
    const menu = selectId('dotsMenu');
    btn.addEventListener('click', (e) => {
        e.stopPropagation();
        menu.classList.toggle('show');
    });

    window.onclick = () => menu.classList.remove('show');
}

const updateScrollMargin = () => {
  const header = selectId('header');
  if (header) {
    const height = header.offsetHeight + 5; 
    document.documentElement.style.setProperty('--header-height', height + 'px');
  }
};
// Resize as header resize
window.addEventListener('resize', updateScrollMargin);

// Mobile Sections Nav Logic
function mobileSecNav() {
        // 1. Setup Elements
    const jumpBtn = selectId('jump-to-summary');
    const cartHeader = selector('.cart-items-header');
    const summarySection = selectId('summary-section');
    const recSection = selectId('product-cart-grid'); 
    const footer = selectId('footer')

    let currentView = 'cart'; // Tracks: 'cart', 'summary', 'rec', 'footer'

    // 2. Enhanced Scroll Function
    const scrollToSection = (target) => {
        // Dynamically get the main header height to ensure full visibility
        const mainHeaderHeight = selectId('header')?.offsetHeight || 0;
        const cartBodyHeight = selectId('cart-body').offsetHeight || 0;
        
        const cartHeaderHeight = cartHeader ? cartHeader.offsetHeight : 0;

        // 3. Combined Offset
        const offSet = mainHeaderHeight;
        const totalOffset = mainHeaderHeight + cartHeaderHeight + cartBodyHeight;
        const targetPosition = target.getBoundingClientRect().top + window.scrollY;

        window.scrollTo({
            top: targetPosition - (target === summarySection ? offSet : totalOffset) - 10, // Subtract header height + buffer
            behavior: 'smooth'
        });
    };

    // 3. Unified Button Click
    jumpBtn.addEventListener('click', (e) => {
        e.preventDefault();
        if (currentView === 'summary' || currentView === 'footer' || currentView === 'rec') {
            scrollToSection(cartHeader); // Jump back to full cart
        } else {
            scrollToSection(summarySection); // Jump to summary
        }
    });

    // 4. Multi-Section Observer
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {  

            if (entry.isIntersecting) {
                if (entry.target === cartHeader) {
                    currentView = 'cart';
                    jumpBtn.innerText = "View Summary ↓";
                    jumpBtn.classList.remove('fab-mode');
                } 
                else if (entry.target === summarySection) {
                    currentView = 'summary';
                    jumpBtn.innerText = "↑ Back to Cart";
                    jumpBtn.classList.remove('fab-mode');
                } 
                else if (entry.target === recSection) {
                    currentView = 'rec';
                    jumpBtn.innerHTML = `
                        <span class="position-relative">
                            <i class="fa-solid fa-cart-shopping text-white fs-5"></i>
                            <span class="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger" id="cart-badge">
                                ${cart.length}
                            </span>
                        </span>`;
                    jumpBtn.classList.add('fab-mode')
                } else if (entry.target === footer) {
                    currentView = 'footer';
                    jumpBtn.innerText = "↑ Top"
                    jumpBtn.classList.add('fab-mode');
                } else if (entry.target === cartHeader && entry.target === recSection) {
                    currentView = 'cart';
                    jumpBtn.innerText = "View Summary ↓";
                    jumpBtn.classList.remove('fab-mode');
                }
            }
        });
    }, { threshold: 0.2 });

    // Start observing
    [cartHeader, summarySection, recSection, footer].forEach(el => {
        if (el) observer.observe(el);
    });
}
// Cart Ui updater
window.updateCartUI = () => {
    // cart header items count
    selectId('cart-header-count').innerHTML = `${cart.length}`
    // jump-btn cart items count
    const badge = selectId('cart-badge');
    if (badge) {
        badge.textContent = cart.length;
        badge.style.transform = 'scale(1.4)';
        setTimeout(() => badge.style.transform = 'scale(1)', 200);
    }

    const cartItems = document.querySelectorAll('.cart-item');
    const selectAllMark = selectId('select-all-items');
    const SubTotalDisplay = selectId('subtotal-display');
    const discountDisplay = selectId('discount-display');
    const totalDisplay = selectId('total-display');
    const cartCounters = document.querySelectorAll('.cart-counter');

    let subTotatalPrice = 0;
    let totalDprice = 0;
    let totalQuantity = 0;

    // Loop through every item to calculate totals
    cartItems.forEach(item => {
        const checkbox = item.querySelector('.item-checkbox');
        const qtyInput = item.querySelector('.item-qty');
        
        const qty = parseInt(qtyInput.value) || 0;
        const unitPrice = parseInt(checkbox.dataset.price) || 0;
        const discountPrice = parseInt(checkbox.dataset.discount) || 0;
        // Only add to price if the item is checked
        if (checkbox.checked) {
            subTotatalPrice += unitPrice * qty;
            totalDprice += discountPrice ? unitPrice - discountPrice : 0;
        }

        // count quantity for cart icons
        totalQuantity += qty;
    });
    // Calculate total
    const total = subTotatalPrice - totalDprice;
    
    // Update UI Elements
    SubTotalDisplay.innerText = subTotatalPrice.toFixed(2);
    discountDisplay.innerText = totalDprice === 0 ? 'No discount' : `-₦${totalDprice.toFixed(2)}`;
    totalDisplay.innerText = total.toFixed(2)
    cartCounters.forEach(counter => counter.innerText = totalQuantity);

    // Sync "Select All" Checkbox status
    const itemCheckboxes = selectorAll('.item-checkbox');
    if (itemCheckboxes.length > 0) {
        const allChecked = Array.from(itemCheckboxes).every(cb => cb.checked);
        selectAllMark.checked = allChecked;
    } else {
        selectAllMark.checked = false;
        console.log('No items, select all unchecked');
    }

    // Persist total count to localStorage for page refreshes
    localStorage.setItem('cartCount', totalQuantity);
}
// --- RENDER CART ITEMS ---
window.renderCartHtml = () => { 
    const cartHtml = cart.map(cartItem => {
        const productId = cartItem.id;
        let matchingItem;
        products.forEach(product => {
            if (product.id === productId) {
                matchingItem = product
            }
        })

        let isAvailable = false;
        let lowStock = false;
        let statusClass = 'text-danger'; 
        let statusText = 'Out of Stock';

        if (matchingItem) {
            isAvailable = matchingItem.stock > 5;
            lowStock = matchingItem.stock <= 5 && matchingItem.stock > 0;
            statusClass = isAvailable ? 'text-success' : lowStock ? 'text-warning' : 'text-danger';
            statusText = isAvailable ? 'In Stock!' : lowStock ? 'Low Stock!' : 'Out of Stock!';
        }

        const checkedIds = JSON.parse(localStorage.getItem('checkedItems')) || []
        const isChecked = checkedIds.includes(matchingItem.id) ? 'checked' : '';
        
        return `
            <div class="d-flex align-items-center justify-content-center mx-auto gap-0 product-card w-100 border rounded-4 product-card-${matchingItem.id} cart-item position-relative" data-id="${matchingItem.id}" id="cart-item">

                <div class="item-img-div flex-shrink-0">
                    <img src="img/${cartItem.img}" class="item-img" alt="${matchingItem.name} image">
                </div>

                <div class="d-flex flex-column justify-content-between ps-3 p-2 item-content">
                    <div class="d-flex justify-content-between">
                        <h5 class="item-name mb-0">
                            ${matchingItem.name}
                        </h5>

                        <label class="custom-checkbox z-2">
                            <input type="checkbox" class="item-checkbox" data-price="${matchingItem.price}" data-discount="${matchingItem.dprice}" data-id="${matchingItem.id}" ${isChecked}>
                            <span class="checkmark"></span> 
                        </label>
                    </div>
                    <p class="item-description mb-2">
                        ${matchingItem.desc}
                    </p>

                    <a href="product.html?id=${matchingItem.id}" class="view-details  stretched-link text-decoration-none text-dark"></a>

                    <div class="d-flex align-items-center gap-4 mb-3">
                        <div class="quantity fw-bold text-muted z-2">
                            Qty: <input type="
                            number" value="${cartItem.qty || 1}" class="item-qty rounded-3 border-1 ps-2" id="product-quantity-${matchingItem.id}" size="1" maxlength="2">
                        </div>
                        ${cartItem.size !== undefined ? 
                            `<div class="fw-bold pe-none text-muted">
                                Size: ${cartItem.size}
                            </div>`
                            : ''
                        } 
                    </div>
                    
                    <div class="d-flex align-items-center gap-1 mb-1"> 
                        ${priceChecker(matchingItem)}
                    </div>

                    <div class="d-flex justify-content-between align-items-center gap-2">
                        <span class="${statusClass} px-1 py-0 stock-warning fw-bold">
                            ${statusText}
                        </span>
                        <button class="delete-btn bg-transparent p-0 z-2" data-product-id="${matchingItem.id}">
                            <i class="fa-solid fa-trash"></i>
                        </button>
                    </div>
                </div>
            </div>
        `
    })

    const cartItemsGrid = selectId('cart-items-grid');
    const cartBody = selector('.cart-body');

    if (cartItemsGrid) {
        if (!cart || cart.length === 0) {
            cartBody.classList.add('empty-show');
            cartItemsGrid.innerHTML = `
                <div class="empty-cart-div d-flex flex-column align-items-center justify-content-center">
                    <i class="fa-solid fa-cart-shopping"></i>
                    <p>Your cart is currently empty.</p>
                </div>
            `;
        } else {
            cartBody.classList.remove('empty-show');
            cartItemsGrid.innerHTML = cartHtml.join('');
        }
    }
}
// --- CHECKMARK ALL TOGGLE ---
selectId('select-all-items').addEventListener('change', (e) => {
    const isChecked = e.target.checked;
    const itemCheckboxes = selectorAll('.item-checkbox')

    // Dont check if cart is empty.
    if (cart.length === 0) {
        e.target.checked = false;
        triggerAlert('⚠️ No items to check')
        return;
    } else {
        // Check all items. 
        itemCheckboxes.forEach(cb => cb.checked = isChecked)
    }
    
    if (isChecked) {
        // Get all product IDs currently in the cart
        const allCartIds = cart.map(item => item.id);
        // Save ALL IDs to the 'checkedItems' storage
        localStorage.setItem('checkedItems', JSON.stringify(allCartIds));
    } else {
        localStorage.setItem('checkedItems', JSON.stringify([]));
    }
    updateCartUI()
});
// --- cArt Item List event delegation ---
{
    const cartContainer = selectId('cart-items-grid');

    // Handle actions inside the cart (Quantity, Delete, Toggles)
    cartContainer.addEventListener('input', (e) => {
        if (e.target.classList.contains('item-qty')) {
            // Prevent quantity from being less than 1
            if (e.target.value < 1 && e.target.value !== "") {
                e.target.value = 1;
            }

            const itemRow = e.target.closest('.cart-item');
            const productId = itemRow.getAttribute('data-id');
            const newQty = parseInt(e.target.value) || 1;

            // Find and update the item in our 'cart' array
            const newCart = [...cart]

            const updatedCart = newCart.map(item => 
                item.id === productId ? { ...item, qty: newQty } : item
            );
            setCart(updatedCart);

            // Quantity alert msg
            if (e.target.value !== '') {
                triggerAlert("✅ Quantity Updated!");
            } else {
                triggerAlert("⚠️ Quantity can't be 0!");
            }
            
            updateCartUI();
            renderAllCartCount();
        }
    });
    // --- Update when specific item checkbox is clicked ---
    cartContainer.addEventListener('change', (e) => {
        // Get checked items id
        let checkedIds = JSON.parse(localStorage.getItem('checkedItems'))

        if (e.target.classList.contains('item-checkbox')) {
            const productId = e.target.getAttribute('data-id')
            const isChecked = e.target.checked;

            if (isChecked) {
                // add if not in storage
                if (!checkedIds.includes(productId)) checkedIds.push(productId);
            } else {
                // remove id if unchecked
                checkedIds = checkedIds.filter(id => id !== productId);
            }
            updateCartUI();
        }

        localStorage.setItem('checkedItems', JSON.stringify(checkedIds))
    });
    // --- Handle delete button clicks Event Delegation --- 
    cartContainer.addEventListener('click', (e) => {
        if (e.target.classList.contains('delete-btn') || e.target.closest('.delete-btn')) {
            const btn = e.target.classList.contains('delete-btn') ? e.target : e.target.closest('.delete-btn');
            const productId = btn.dataset.productId;
            const updatedCart = cart.filter(item => item.id !== productId);
            
            // Update cart
            updatedCart.length < cart.length ? 
            setCart(updatedCart) :
            console.warn(`Item with ID ${productId} not found in cart.`);

            // Alert messages
            if (updatedCart.length === 0) {
                triggerAlert("⚠️ Your cart is empty now!");
            } else {
                triggerAlert("⚠️ Item removed from cart");
            }

            // Remove item from the 'checkedItems' list
            let checkedIds = JSON.parse(localStorage.getItem('checkedItems')) || [];
            checkedIds = checkedIds.filter(id => id !== productId);
            localStorage.setItem('checkedItems', JSON.stringify(checkedIds));

            // Remove item from UI    
            const itemRow = selector(`.product-card-${productId}`);
            if (itemRow) {
                itemRow.remove();
            }

            renderAllCartCount();
            updateCartUI();
            syncAllButtons(productId);

            if (cart.length === 0) {
                renderCartHtml();
            }
        }
    });
}
// --- PRODUCT GRID RENDER ---
function renderCartRecommendations() {
    const recommendations = shuffledProducts(products).filter(p => !cart.some(c => c.id === p.id)).slice(0, 10);

    const recGrid = selectId('product-cart-grid');
    recGrid.innerHTML = recommendations.map(p => ProductCardComponent(p, 'cart')).join('');

    // --- ADD TO CART BTNS DLEGATION ---
    recGrid.addEventListener('click', (e) => {
        const target = e.target;
        const id = target.dataset.id;

        const previewBtn = e.target.closest('.preview');
        if (previewBtn) {
            const id = previewBtn.getAttribute('data-product-id');
            openProduct(id);
        }

        // Add to cart Btn 
        if (target.classList.contains('btn-add-grid')) {
            addToCart(id, 1, true);
            renderAllCartCount();
            renderCartHtml();
            updateCartUI();
        }
        // Quantity Toggle (+ / -)
        if (target.classList.contains('btn-qty-plus')) {
            updateQty(id, 1);
            updateCartUI();
        } 
        if (target.classList.contains('btn-qty-minus')) {
            updateQty(id, -1);
            updateCartUI();
        } 
    })
};
// --- PRODUCTS MODAL ---
function initModal() {
    const modalBody = selectId('modal-body');
    
    window.openProduct = (id) => {
        // Find id from products
        const p = products.find(item => item.id === id);
        if (!p) {
            console.error("Product not found for ID:", id);
            return;
        }
        // link to product
        const productLink = `product.html?id=${id}`
        
        modalBody.innerHTML = generateProductComponent(p, 'cartModal', productLink);

        // Show Modal
        selectId('productModal').classList.remove('d-none');
        document.body.style.overflow = 'auto';
    }

    window.closeModal = () => {
        selectId('productModal').classList.add('d-none');
        document.body.style.overflow = 'auto';
    }

    // --- MODAL ADD TO CART BTN ---
    modalBody.addEventListener('click', (e) => {
        const target = e.target;
        const id = target.dataset.id;

        if (target.classList.contains('btn-add-modal')) {
            addToCart(id, 1, false);
            renderCartHtml();
        }
        // Quantity Toggle (+ / -)
        if (target.classList.contains('btn-qty-plus')) {
            updateQty(id, 1);
            updateCartUI();
        } 
        if (target.classList.contains('btn-qty-minus')) updateQty(id, -1);
    })
}

selectId('checkout-btn').addEventListener('click', () => {
    // Get all checked checkboxes in cart
    const selectedCheckboxes = document.querySelectorAll('.item-checkbox:checked');
    
    const selectedItemsId = Array.from(selectedCheckboxes).map(cb => {
        // Find the closest cart item container to get its specific image
        const parentItem = cb.closest('.cart-item'); 
        const currentImg = parentItem.querySelector('img').src;

        return {
        id: cb.getAttribute('data-id'),
        chosenImg: currentImg
        };
    });

    // clear buy now storage
    localStorage.removeItem('buyNowItem');
    // Save only these marked items to LocalStorage
    localStorage.setItem('checkoutItems', JSON.stringify(selectedItemsId));

    // Redirect to the checkout page
    if (selectedCheckboxes.length > 0) {
        selectId('checkout-btn').innerHTML = 'Processing...'
        setTimeout(() => {
            window.location.href = 'checkout.html';
        }, 600)
    } else {
        triggerAlert('⚠️ Atleast one item must be marked in Cart!')
    }
})

// --- INITIALIZE ON PAGE LOAD ---
window.addEventListener('load', () => {
    dotMenu();
    updateScrollMargin();
    mobileSecNav();
    renderAllCartCount();
    renderCartHtml();
    updateCartUI();
    renderCartRecommendations();
    initModal();
});

