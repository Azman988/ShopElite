import { cart } from '../cart.js';
import { selectorAll } from './dom.js';

function renderAllCartCount() {
    let cartNum = 0;

    cart.forEach(item => {
        cartNum += item.qty
    })

    const cartCounter = selectorAll('.cart-qty-count');
    cartCounter.forEach(counter => {
        counter.textContent = cartNum;
    })
}

export { renderAllCartCount };