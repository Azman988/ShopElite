import { selectId } from "./dom.js";

export function triggerAlert(message) {
  const toast = selectId('cart-toast') || selectId('cart-update-toast') || selectId('review-toast');
  toast.innerHTML = message;

  if (toast.dataset.timerId) {
    clearTimeout(parseInt(toast.dataset.timerId));
  }

  toast.classList.remove('show');
  void toast.offsetWidth; // The browser "resets" the element here

  toast.classList.add('show');

  const newTimer = setTimeout(() => {
    toast.classList.remove('show');
    delete toast.dataset.timerId;
  }, 1500);

  // Store the timer ID on the element to avoid global variables
  toast.dataset.timerId = newTimer;
}

