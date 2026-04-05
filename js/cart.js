let cart = JSON.parse(localStorage.getItem('Cart')) || [];

function setCart(newCart) {
    cart = newCart;
    localStorage.setItem('Cart', JSON.stringify(cart))
};

export { cart, setCart }

