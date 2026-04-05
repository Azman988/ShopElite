import { selector, selectorAll, selectId } from './utils/dom.js';
import {products} from './data/products.js'
import { shuffledProducts } from './utils/shuffle.js';
import { ProductCardComponent, generateProductComponent, addToCart, updateQty, buyNow } from './utils/product-template.js';
import { renderAllCartCount } from './utils/cart-count.js';

// --- WELCOME POP UP MSG ---
function showWelcomePopup() {
    const header = document.querySelector('header') || document.querySelector('.navbar');
    const popup = document.getElementById('welcome-popup');

    if (header && popup) {
        const headerHeight = header.offsetHeight;
        popup.style.top = headerHeight + 'px';

        setTimeout(() => {
            popup.classList.add('active');
        }, 500);
        setTimeout(() => {
            dismissPopup();
        }, 3000);
    }
}
// --- MANUAL WELCOME POP DISMISS FUNCTION ---
window.dismissPopup = () => {
    const popup = document.getElementById('welcome-popup');
    if (popup) popup.classList.remove('active');
};

window.navControl = (control) => {
    const container = selectId('site-side-nav');
    const logo = selectId('logo')
    const topNav = selectId('main-top-navs')
    const hideBtn = selectId('hide-btn');

    if (control === 'show') {
        hideBtn.classList.remove('d-none')
        container.classList.add('show')
        logo.classList.remove('d-none')
        topNav.classList.add('d-none')
    } else {
        container.classList.remove('show')
        logo.classList.add('d-none')
        topNav.classList.remove('d-none')
    } 
    // check on page load
    // if (load && load === 'load') {
    //     // hide back (hide btn)
    //     hideBtn.classList.add('d-none')
    //     logo.classList.remove('d-none')
    //     topNav.classList.add('d-none')
    // }
}
// Header heights claculation
const updateHeaderHeight = () => {
    // Full header height
    const header = selectId('header');
    if (header) {
        const height = header.offsetHeight;
        document.documentElement.style.setProperty('--header-height', height + 'px');
    }
    // Top nav height
    const topNav = selectId('top-nav');
    if (topNav) {
        const height = topNav.offsetHeight;
        document.documentElement.style.setProperty('--topNav-height', height + 'px');
    }
};
// Run on window resize (important for responsive headers)
window.addEventListener('resize', updateHeaderHeight);

// --- PRODUCT GRID RENDER ---
function renderProductHtml(array, target = '') {
    let productLists;

    if (target === 'pageRender') {
        productLists = shuffledProducts(array).map(product => ProductCardComponent(product, 'main')).join('');
    } else if (target === '') {
        productLists = array.map(product => ProductCardComponent(product, 'main')).join('');
    }

    const productContainer = selectId('product-grid-container');
    productContainer.innerHTML = '';
    productContainer.innerHTML = productLists;

    productContainer.addEventListener('click', (e) => {
        const target = e.target;
        const id = target.dataset.id;

        const previewBtn = e.target.closest('.preview');
        if (previewBtn) {
            const id = previewBtn.getAttribute('data-product-id');
            openProduct(id);
        }

        // Add from Grid 
        if (target.classList.contains('btn-add-grid')) addToCart(id, 1, true);
        // Quantity Toggle (+ / -)
        if (target.classList.contains('btn-qty-plus')) updateQty(id, 1);
        if (target.classList.contains('btn-qty-minus')) updateQty(id, -1);
        // buy now btn
        if (target.classList.contains('buy-now-btn')) buyNow(id, 'main');
    })
}
// --- PRODUCTS MODAL ---
function initModal() {
    const modalBody = selectId('modal-body');
    // open modal
    window.openProduct = (id) => {
        // Find id from products
        const p = products.find(item => item.id === id);
        if (!p) {
            console.error("Product not found for ID:", id);
            return;
        }
        // link to product reviews
        const productLink = `product.html?id=${id}`
        
        modalBody.innerHTML = generateProductComponent(p, 'modal', productLink);

        // Show Modal
        selectId('productModal').classList.remove('d-none');
        document.body.style.overflow = 'auto';
    }
    // close modal
    window.closeModal = () => {
        selectId('productModal').classList.add('d-none');
        document.body.style.overflow = 'auto';
    }

    // --- Modal btn func ---
    modalBody.addEventListener('click', (e) => {
        const target = e.target;
        const id = target.dataset.id;

        const modalAddBtn = target.classList.contains('btn-add-modal')
        if (modalAddBtn) {
            addToCart(id, 1, false);
        }
        // Quantity Toggle (+ / -)
        if (target.classList.contains('btn-qty-plus')) updateQty(id, 1);
        if (target.classList.contains('btn-qty-minus')) updateQty(id, -1);
        // buy now btn
        if (target.classList.contains('buy-now-btn')) {
            selectId('modal-buy-btn').innerHTML = 'processing...';

            setTimeout(() => {
                buyNow(id, 'modal')
            }, 600)  
        }
    })
}
// --- SEARCH RENDER ---
function renderSearch() {
    const status = selector('#status_text');
    const searchInput = selector('#search-bar');
    let combinedList;
    if (!searchInput) return;

    searchInput.addEventListener('input', (e) => {
        const searchTerm = e.target.value.toLowerCase();
        
        const matchedItems = [];
        const unMatchedItems = [];
        products.forEach(product => {
            if (String(product.name).toLowerCase().includes(searchTerm) || String(product.desc).toLowerCase().includes(searchTerm) || String(product.category).toLowerCase().includes(searchTerm)) {
                matchedItems.push(product)
            } else {
                unMatchedItems.push(product)
            }
        });
        combinedList = [...matchedItems, ...unMatchedItems]        
    })

    selectId('search-icon').addEventListener('click', () => {
        if (searchInput) searchInput.focus();

        if (combinedList && combinedList.length > 0 && searchInput.value.trim() !== '') {
            status.textContent = `Search results for "${searchInput.value}"`;
            renderProductHtml(combinedList);
        }
    })
}
{ // --- ITEM NAVS SCROLL BTN ---
    const menu = selectId('scroll-menu');
    const btnPrev = selectId('scroll-prev');
    const btnNext = selectId('scroll-next');

    // Function to handle visibility
    const updateButtons = () => {
        const scrollLeft = menu.scrollLeft;
        const maxScroll = menu.scrollWidth - menu.clientWidth;

        // Hide Left if at start
        btnPrev.classList.toggle('d-none', scrollLeft <= 1);
        
        // Hide Right if at end
        btnNext.classList.toggle('d-none', scrollLeft >= maxScroll - 1);
    };

    // Click to Scroll
    window.scrollMenu = (direction) => {
        const scrollAmount = 200; // Adjust for scroll distance
        menu.scrollBy({ left: direction * scrollAmount, behavior: 'smooth' });
    };

    // Listen for scroll and resize
    menu.addEventListener('scroll', updateButtons);
    window.addEventListener('resize', updateButtons);
    // Initial check on load
    window.addEventListener('load', updateButtons);
}
{ // --- ITEMS NAVS --- 
    selectId('all-products-nav').addEventListener('click', () => {
        renderProductHtml(products)
    })
    selectorAll('.product_nav').forEach(navBtn => {
        navBtn.addEventListener('click', () => {
            const categories = navBtn.textContent.trim();
            const matchedItems = [];
            const unMatchedItems = [];

            products.forEach(product => {
                if (product.category.includes(categories)) {
                    matchedItems.push(product)
                } else {
                    unMatchedItems.push(product)
                }
            });

            const combinedList = [...matchedItems, ...unMatchedItems]

            renderProductHtml(combinedList)
        })
    })
}
// --- HANDLE EVENT LISTENER FOR ACCORDION and NAVMENU ---
document.addEventListener("click", (e) => {
    const btn = e.target.closest('[data-bs-toggle="collapse"]');
    const navLink = e.target.closest('.nav-link');
    const openNavbar = document.querySelector(".navbar-collapse.show");

    // --- 1. TOGGLE LOGIC (ACCORDIONS & NAVBARS) ---
    if (btn) {
        e.preventDefault();
        const targetId = btn.getAttribute("data-bs-target");
        const target = document.querySelector(targetId);

        //Looking for data-bs-parent attribute
        const parentAttr = btn.getAttribute("data-bs-parent");
        let parent = parentAttr ? document.querySelector(parentAttr) : null;
        const isOpening = !target.classList.contains("show");

        // If no attribute, look for closest wrapper with class "accordion"
        if (!parent) parent = btn.closest('.accordion');

        // --- ACCORDION "CLOSE OTHERS" LOGIC ---
        // Only run if we are opening a new item AND we found a valid parent container
        if (isOpening && parent) {
            const openOtherItems = parent.querySelectorAll(".collapse.show");
            
            openOtherItems.forEach((openItem) => {
            if (openItem !== target) {
                // Slide the old item up
                openItem.style.height = openItem.scrollHeight + "px";
                setTimeout(() => {
                openItem.style.height = "0";
                openItem.classList.remove("show");
                }, 10);
                
                // Reset the button state (rotate arrow back) for the closed item
                const otherBtn = document.querySelector(`[data-bs-target="#${openItem.id}"]`);
                if (otherBtn) otherBtn.classList.add("collapsed");
            }
            });
        }

        // --- ANIMATE THE CLICKED ITEM ---
        if (isOpening) {
            // Slide Down
            target.classList.add("show");
            target.style.height = "0";
            setTimeout(() => {
            target.style.height = target.scrollHeight + "px";
            }, 10);
            btn.classList.remove("collapsed");
        } else {
            // Slide Up
            target.style.height = target.scrollHeight + "px";
            setTimeout(() => {
            target.style.height = "0";
            }, 10);
            setTimeout(() => {
            target.classList.remove("show");
            }, 350);
            btn.classList.add("collapsed");
        }

        btn.setAttribute("aria-expanded", isOpening);
    } 
        // --- 2. NAVBAR AUTO-CLOSE LOGIC ---
    else if (openNavbar) {
        // Close if clicking a link or clicking outside the menu area
        if (!e.target.closest(".navbar-collapse") || navLink) {
        openNavbar.style.height = "0";
        setTimeout(() => openNavbar.classList.remove("show"), 350);
        }
    }

    // --- 3. PRODUCT PREVIEW DETAILS
    
});
// Run all on page load
window.addEventListener('load', () => {
    // navControl('show', "load");
    showWelcomePopup();
    updateHeaderHeight();
    renderProductHtml(products, 'pageRender');
    initModal();
    renderSearch();
    renderAllCartCount();
});