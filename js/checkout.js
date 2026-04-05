import { selectId, selectorAll } from "./utils/dom.js";
import { products } from "./data/products.js";
import { cart } from "./cart.js";

// checkout html component
function checkItemHtml(p, source, selectedItem, cartItem) {
    return `
        <div class="d-flex align-items-center gap-3 p-2 border-bottom border-end rounded-4 bg-white checkout-item" id="checkout-item" data-discount="${p.dprice}" data-price="${p.price}">
            <img src="${source === 'buyNow' ? `img/${p.img}` : `${selectedItem.chosenImg}`}" width="140" height="140" class="rounded-4 flex-shrink-0">
            
            <div class="text-nowrap d-flex flex-column gap-2 item-content">
                <h6 class="mb-2 text-muted">${p.name}</h6>
                <div class="fw-bold d-flex gap-1">
                    ${p.dprice ? `
                        <div class="text-decoration-line-through text-muted">
                            ₦${p.price}
                        </div>
                        <div class="fw-bold text-success price">
                            ₦${p.dprice}
                        </div>`
                        : 
                        `<div class="fw-bold text-dark price">
                            ₦${p.price}
                        </div>`}
                </div>
                <div class="d-flex gap-1">Qty: <div class="qty">${source === 'buyNow' ? `${p.qty}` : `${cartItem.qty}`}</div></div>
            </div>
        </div>
    `
}
// render on page load
window.onload = () => {
    // Get the items from LocalStorage
    const buyNowItem = JSON.parse(localStorage.getItem('buyNowItem'));
    const selectedItemsId = JSON.parse(localStorage.getItem('checkoutItems'));
    const isRegistered = JSON.parse(localStorage.getItem('userToken'));
    const deliveryInfo = JSON.parse(localStorage.getItem('deliveryInfo'));
    const container = selectId('checkout-list');

    if (isRegistered || deliveryInfo) {
        closeForm()
    } else {
        openForm()
        // Suggest signup
        selectId('reg-cta').innerHTML = `Don't have an acct? <a href="/Frontend/auth.html#register" class="border-0 px-1  text-warning fw-light">Register</a>`
    }
    // CheckOut header item count
    selectId('checkout-header-count').innerHTML = `${buyNowItem ? buyNowItem.length : selectedItemsId.length}`;
    // Render html based on checkout type cart or buy now
    if (buyNowItem) {
        container.innerHTML = buyNowItem.map(item => {
            return checkItemHtml(item, 'buyNow')
        }); 
    } else {
        container.innerHTML = selectedItemsId.map(selectedItem => {
            // Find the product details by ID
            const productInfo = products.find(p => p.id === selectedItem.id);
            const cartItem = cart.find(i => i.id === selectedItem.id)
            if (productInfo && cartItem) {
                return checkItemHtml(productInfo, 'cart', selectedItem, cartItem)
            }
        }).join('');
    }
    // Delivery question mark tag
    const btn = selectId('delivery-question');
    const menu = selectId('delivery-question-text');
    btn.addEventListener('click', (e) => {
        e.stopPropagation();
        menu.classList.toggle('d-none');
    });
    window.onclick = () => menu.classList.add('d-none');
    
    itemNavHandler();
    displayDeliveryDetails();
    priceSummary();
};
// checkout items nav btn function
function itemNavHandler() {
    const container = selectId('checkout-list');
    const btnPrev = selectId('scroll-prev');
    const btnNext = selectId('scroll-next');
    // Function to handle visibility
    const updateButtons = () => {
        const scrollLeft = container.scrollLeft;
        const maxScroll = container.scrollWidth - container.clientWidth;

        // Hide Left if at start
        btnPrev.classList.toggle('d-none', scrollLeft <= 1);
        
        // Hide Right if at end
        btnNext.classList.toggle('d-none', scrollLeft >= maxScroll - 1);
    };

    // Hide btn if container not scrollable
    if (container.scrollWidth <= container.clientWidth) {
        btnNext.classList.add('d-none')
    }

    // Click to Scroll
    window.scrollcontainer = (direction) => {
        const scrollAmount = 300; 
        container.scrollBy({ left: direction * scrollAmount, behavior: 'smooth' });
    };

    // Listen for scroll and resize
    container.addEventListener('scroll', updateButtons);
    window.addEventListener('resize', updateButtons);
}
// Delivery form modal control
window.openForm = () => {
    selectId('deliveryFormModal').classList.remove('d-none');
    selectId('form-wrapper').classList.remove('d-none')
    document.body.style.overflow = 'auto';
}
window.closeForm = () => {
    selectId('deliveryFormModal').classList.add('d-none');
} 
// Form submot function  
selectId('delivery-form').addEventListener('submit', (e) => {
    e.preventDefault();

    if (!e.target.checkValidity()) {
        e.target.classList.add('was-validated');
        return; // STOP the function here; don't save to LocalStorage
    } 

    const details = {
        name: selectId('name').value,
        phone: selectId('phone').value,
        address: selectId('address').value,
        mail: selectId('email').value
    };

    localStorage.setItem('deliveryInfo', JSON.stringify(details));

    const saveBtnEl = selectId('save-details-btn');
    saveBtnEl.innerHTML = 'Saving...'
    saveBtnEl.style.pointerEvents = 'none';
        
    setTimeout(() => {
        saveBtnEl.innerHTML = 'Save details'
        saveBtnEl.style.pointerEvents = 'auto';
        closeForm();
        displayDeliveryDetails();
    }, 800)
    
    selectId('name').value = '';
    selectId('phone').value = '';
    selectId('address').value = '';
    selectId('email').value = '';
})
// render delivery details after form filled.
function displayDeliveryDetails() {
    // --- List delivery details ---
    const storedData = localStorage.getItem('deliveryInfo');
    const summaryDiv = selectId('delivery-details');

    if (storedData) {
    const info = JSON.parse(storedData);
    summaryDiv.innerHTML = `
        <div class="p-1">
            <p><strong>Name:</strong> ${info.name}</p>
            <p><strong>Email:</strong> ${info.mail}</p>
            <p><strong>Phone:</strong> ${info.phone}</p>
            <p class="mb-0"><strong>Address:</strong> ${info.address}</p>
        </div>
    ` 
    } else {
        summaryDiv.innerHTML = `<div class="w-100 text-center fw-bold py-5">Pls fill your delivery details through the reset link above.`;
    }
}
// render price summary
function priceSummary() {
    const items = selectorAll('.checkout-item');
    const subTotalDisplay = selectId('subtotal-display');
    const discountDisplay = selectId('discount-display');
    const deliveryDisplay = selectId('delivery-display');
    const totalDisplay = selectId('total-display');

    let subTotatalPrice = 0;
    let totalDprice = 0;
    let deliveryFee;
    let total = 0;

    items.forEach(item => {
        const dPrice = parseInt(item.dataset.discount) || 0;
        const unitPrice = parseInt(item.dataset.price) || 0;
        const qtyEl = item.querySelector('.qty').innerHTML;

        const qty = parseInt(qtyEl) || 0;
        subTotatalPrice += unitPrice * qty;
        totalDprice += dPrice ? unitPrice - dPrice : 0;
    })

    // Calculate delivery fee 
    if (subTotatalPrice < 1) {
        deliveryFee = 0;
    } else if (subTotatalPrice < 30000) {
        deliveryFee = 1500;
    } else {
        deliveryFee = 0.00;
    }
    total = (subTotatalPrice - totalDprice) + deliveryFee; 

    subTotalDisplay.innerText = subTotatalPrice.toFixed(2);
    discountDisplay.innerText = totalDprice === 0 ? 'No discount' : `-₦${totalDprice.toFixed(2)}`;
    deliveryDisplay.innerText = deliveryFee === 0 ? 'Free' : deliveryFee;
    totalDisplay.innerText = total.toFixed(2)
}