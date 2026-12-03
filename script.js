
// ================= MENU BUTTON =================

const menuBtn = document.getElementById("menuBtn");
const navLinks = document.getElementById("navLinks");

if (menuBtn && navLinks) {
    menuBtn.addEventListener("click", () => {
        const isOpen = navLinks.classList.toggle("active");

        menuBtn.setAttribute("aria-expanded", isOpen);
        menuBtn.textContent = isOpen ? "✕" : "☰";
    });

    navLinks.querySelectorAll("a").forEach(link => {
        link.addEventListener("click", () => {
            navLinks.classList.remove("active");
            menuBtn.textContent = "☰";
            menuBtn.setAttribute("aria-expanded", "false");
        });
    });
}


// ================= FOOTER YEAR =================

document.querySelectorAll(".year").forEach(item => {
    item.textContent = new Date().getFullYear();
});


// ================= CONTACT FORM =================

const contactForm = document.getElementById("contactForm");

if (contactForm) {
    contactForm.addEventListener("submit", event => {
        event.preventDefault();

        const name = document.getElementById("name").value.trim();
        const email = document.getElementById("email").value.trim();
        const message = document.getElementById("message").value.trim();

        const formMessage = document.getElementById("formMessage");

        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        // FIXED: added || between conditions
        if (!name || !email || !message) {
            formMessage.textContent = "Please fill in all fields.";
            formMessage.className = "form-message error";
            return;
        }

        if (!emailPattern.test(email)) {
            formMessage.textContent = "Please enter a valid email address.";
            formMessage.className = "form-message error";
            return;
        }

        formMessage.textContent =
            "Thank you! Your message has been received.";

        formMessage.className = "form-message success";

        contactForm.reset();
    });
}


// ================= SHOPPING CART =================

const CART_KEY = "cozyCoffeeCart";
const POINTS_KEY = "cozyCoffeePoints";
const ORDERS_KEY = "cozyCoffeeOrders";
const COUPON_KEY = "cozyCoffeeCoupon";

function getLoyaltyPoints() {
    return Number(localStorage.getItem(POINTS_KEY)) || 0;
}

function updateLoyaltyDisplay(cartTotal = 0) {
    const pointsElement = document.getElementById("loyaltyPoints");
    const earningElement = document.getElementById("pointsToEarn");
    if (pointsElement) pointsElement.textContent = getLoyaltyPoints() + " pts";
    if (earningElement) earningElement.textContent = Math.floor(cartTotal / 10) + " pts";
}

function getCart() {
    try {
        return JSON.parse(localStorage.getItem(CART_KEY)) || [];
    } catch (error) {
        return [];
    }
}

function saveCart(cart) {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
}

function formatPrice(amount) {
    // FIXED: added template literal backticks
    return `EGP ${Number(amount).toLocaleString("en-EG")}`;
}

// Delivery inside Cairo and Giza is EGP 90.
function getDeliveryFee() {
    const city = document.getElementById("deliveryCity")?.value || "";
    return ["Cairo", "Giza"].includes(city) ? 90 : 0;
}



// ================= DRINK SIZE AND PRICE =================

document.querySelectorAll("[data-size-select]").forEach(select => {
    const card = select.closest(".coffee-card");
    const button = card ? card.querySelector(".add-cart-btn") : null;
    const priceLabel = card ? card.querySelector(".price") : null;

    if (!button || !priceLabel) return;

    const updateDrinkPrice = () => {
        const option = select.options[select.selectedIndex];
        const size = select.value;
        const price = Number(option.dataset.price);

        button.dataset.price = price;
        button.dataset.id = button.dataset.baseId + "-" + size;
        button.dataset.name = button.dataset.baseName + " (" + size.charAt(0).toUpperCase() + size.slice(1) + ")";
        priceLabel.textContent = formatPrice(price);
    };

    select.addEventListener("change", updateDrinkPrice);
    updateDrinkPrice();
});


// ================= ADD TO CART =================

document.querySelectorAll(".add-cart-btn").forEach(button => {

    button.addEventListener("click", () => {

        const cart = getCart();
        const id = button.dataset.id;
        const existing = cart.find(item => item.id === id);

        if (existing) {
            existing.quantity += 1;
        } else {
            cart.push({
                id: id,
                name: button.dataset.name,
                price: Number(button.dataset.price),
                image: button.dataset.image,
                quantity: 1
            });
        }

        saveCart(cart);

        button.textContent = "Added ✓";

        setTimeout(() => {
            button.textContent = "Add to Cart";
        }, 1000);

    });

});


// ================= DISPLAY CART =================

const cartItemsElement = document.getElementById("cartItems");

if (cartItemsElement) {

    function renderCart() {

        const cart = getCart();

        if (cart.length === 0) {

            cartItemsElement.innerHTML = `
                <div class="empty-cart">
                    <h2>Your cart is empty</h2>
                    <p>You have not added any coffee yet.</p>
                    <a class="btn" href="services.html">
                        Explore the Menu
                    </a>
                </div>
            `;

        } else {

            cartItemsElement.innerHTML = cart.map(item => `

                <article class="cart-item">

                    <img src="${item.image}" alt="${item.name}">

                    <div>
                        <h3>${item.name}</h3>

                        <p>${formatPrice(item.price)} each</p>

                        <div class="quantity-controls">

                            <button data-action="decrease"
                                data-id="${item.id}">−</button>

                            <strong>${item.quantity}</strong>

                            <button data-action="increase"
                                data-id="${item.id}">+</button>

                        </div>
                    </div>

                    <div class="item-actions">

                        <strong>
                            ${formatPrice(item.price * item.quantity)}
                        </strong>

                        <br>

                        <button class="remove-btn"
                            data-action="remove"
                            data-id="${item.id}">
                            Remove
                        </button>

                    </div>

                </article>

            `).join("");

        }

        const subtotal = cart.reduce(
            (sum, item) => sum + item.price * item.quantity,
            0
        );
        const couponDiscount = calculateDiscount(subtotal, getActiveCoupon());
        const rewards = getRewardsRedemption(Math.max(0, subtotal - couponDiscount));
        const discount = couponDiscount + rewards.discount;
        const total = Math.max(0, subtotal - discount) + getDeliveryFee();
        const discountElement = document.getElementById("cartDiscount");
        if (discountElement) discountElement.textContent = "-" + formatPrice(discount);

        const subtotalElement = document.getElementById("cartSubtotal");
        const totalElement = document.getElementById("cartTotal");

        if (subtotalElement) {
            subtotalElement.textContent = formatPrice(subtotal);
        }

        if (totalElement) {
            totalElement.textContent = formatPrice(total);
        }

        updateLoyaltyDisplay(Math.max(0, subtotal - discount));

    }


    // ================= QUANTITY AND REMOVE =================

    cartItemsElement.addEventListener("click", event => {

        const button = event.target.closest("button[data-action]");

        if (!button) return;

        const cart = getCart();

        const item = cart.find(
            product => product.id === button.dataset.id
        );

        if (!item) return;

        if (button.dataset.action === "increase") {
            item.quantity++;
        }

        if (button.dataset.action === "decrease") {
            item.quantity--;
        }

        let updatedCart = cart.filter(
            product => product.quantity > 0
        );

        if (button.dataset.action === "remove") {
            updatedCart = cart.filter(
                product => product.id !== button.dataset.id
            );
        }

        saveCart(updatedCart);

        renderCart();

    });

    renderCart();

}



const redeemToggle = document.getElementById("redeemPoints");
if (redeemToggle) {
    redeemToggle.addEventListener("change", () => {
        const balance = getLoyaltyPoints();
        const message = document.getElementById("rewardsMessage");
        if (redeemToggle.checked && balance < 100) {
            redeemToggle.checked = false;
            if (message) message.textContent = "You need at least 100 points before redeeming.";
        } else if (message) {
            message.textContent = redeemToggle.checked
                ? "Your available points will be applied as a discount at checkout."
                : "Points are saved for a future order.";
        }
        if (typeof renderCart === "function") renderCart();
        updateDeliveryAndTotal();
    });
}

// ================= CHECKOUT =================

const paymentDetails = document.getElementById("paymentDetails");
document.querySelectorAll('input[name="paymentMethod"]').forEach(input => {
    input.addEventListener("change", () => {
        if (!paymentDetails) return;
        const content = {
            "InstaPay": '<strong>InstaPay transfer</strong><p>Send the order amount to the store\'s InstaPay account. The account number / payment QR will appear here once supplied by the store.</p><div class="payment-placeholder">InstaPay account details will be added here.</div><small>Demo only: transfers are not automatically verified.</small>',
            "Vodafone Cash": '<strong>Vodafone Cash wallet</strong><p>Transfer the order amount to the store wallet number.</p><div class="payment-placeholder">Vodafone Cash number will be added here.</div><small>Demo only: wallet transfers are not automatically verified.</small>',
            "Visa": '<strong>Visa / Mastercard</strong><p>Card number, expiry date and security code must be entered only on a secure hosted payment page.</p><div class="payment-placeholder">Secure Visa checkout will open here after connecting a payment gateway (such as Paymob).</div><small>Do not enter real card details on this demo website. No card data is collected or stored here.</small>',
            "Cash on Delivery": '<strong>Cash on Delivery</strong><p>Pay the full order total in cash when your order arrives. Delivery inside Cairo and Giza is EGP 90.</p>'
        };
        paymentDetails.innerHTML = content[input.value] || "Select a payment method.";
    });
});

const deliveryCity = document.getElementById("deliveryCity");
const deliveryFeeElement = document.getElementById("deliveryFee");
const deliveryNote = document.getElementById("deliveryNote");
const DELIVERY_FEE = 90;



function updateDeliveryAndTotal() {
    if (!deliveryCity) return;
    const city = deliveryCity.value;
    if (deliveryFeeElement) deliveryFeeElement.textContent =
        ["Cairo", "Giza"].includes(city) ? formatPrice(DELIVERY_FEE) : (city === "Other" ? "Contact us" : formatPrice(0));
    if (deliveryNote) {
        deliveryNote.textContent = ["Cairo", "Giza"].includes(city)
            ? "Delivery fee inside Cairo and Giza: EGP 90."
            : city === "Other" ? "Please contact the store to confirm delivery availability and fees outside Cairo and Giza."
            : "Choose Cairo or Giza to calculate delivery.";
    }
    const cart = getCart();
    const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const couponDiscount = calculateDiscount(subtotal, getActiveCoupon());
    const rewards = getRewardsRedemption(Math.max(0, subtotal - couponDiscount));
    const discount = couponDiscount + rewards.discount;
    const total = Math.max(0, subtotal - discount) + getDeliveryFee();
    const subtotalElement = document.getElementById("cartSubtotal");
    const discountElement = document.getElementById("cartDiscount");
    const totalElement = document.getElementById("cartTotal");
    if (subtotalElement) subtotalElement.textContent = formatPrice(subtotal);
    if (discountElement) discountElement.textContent = "-" + formatPrice(discount);
    if (totalElement) totalElement.textContent = formatPrice(total);
    updateLoyaltyDisplay(Math.max(0, subtotal - discount));
}
if (deliveryCity) deliveryCity.addEventListener("change", updateDeliveryAndTotal);

const checkoutButton = document.getElementById("checkoutBtn");

if (checkoutButton) {

    checkoutButton.addEventListener("click", () => {

        const message = document.getElementById("checkoutMessage");

        if (getCart().length === 0) {

            message.textContent = "Your cart is empty.";
            message.className = "form-message error";

            return;
        }

        const selectedPayment = document.querySelector('input[name="paymentMethod"]:checked');
        if (!selectedPayment) {
            message.textContent = "Please choose a payment method.";
            message.className = "form-message error";
            return;
        }

        const paymentMethod = selectedPayment.value;
        const customerName = document.getElementById("customerName")?.value.trim() || "";
        const customerPhone = document.getElementById("customerPhone")?.value.trim() || "";
        const deliveryCityValue = document.getElementById("deliveryCity")?.value || "";
        const deliveryAddress = document.getElementById("deliveryAddress")?.value.trim() || "";
        if (!customerName || !customerPhone || !deliveryCityValue || !deliveryAddress) {
            message.textContent = "Please complete your name, phone number, governorate and full address.";
            message.className = "form-message error";
            return;
        }
        if (deliveryCityValue === "Other") {
            message.textContent = "Please contact the store to confirm delivery outside Cairo and Giza before placing your order.";
            message.className = "form-message error";
            return;
        }
        const cart = getCart();
        const subtotal = cart.reduce((sum, item) => sum + Number(item.price) * Number(item.quantity), 0);
        const appliedCoupon = getActiveCoupon();
        const couponDiscount = calculateDiscount(subtotal, appliedCoupon);
        const rewards = getRewardsRedemption(Math.max(0, subtotal - couponDiscount));
        const discount = couponDiscount + rewards.discount;
        const deliveryFee = getDeliveryFee();
        const orderTotal = Math.max(0, subtotal - discount) + deliveryFee;
        const earnedPoints = Math.floor(Math.max(0, subtotal - discount) / 10);
        const newBalance = getLoyaltyPoints() - rewards.points + earnedPoints;
        const orderNumber = "CC-" + Date.now().toString().slice(-8);
        const orders = getOrders();
        orders.push({
            orderNumber,
            items: cart.map(item => ({ id: item.id, name: item.name, quantity: item.quantity, price: item.price, image: item.image })),
            subtotal,
            discount,
            coupon: appliedCoupon,
            pointsRedeemed: rewards.points,
            rewardsDiscount: rewards.discount,
            total: orderTotal,
            deliveryFee,
            customerName,
            customerPhone,
            deliveryCity: deliveryCityValue,
            deliveryAddress,
            paymentMethod,
            status: "received",
            createdAt: new Date().toISOString()
        });
        localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));

        localStorage.setItem(POINTS_KEY, String(newBalance));
        saveCart([]);
        localStorage.removeItem(COUPON_KEY);
        if (redeemToggle) redeemToggle.checked = false;
        const rewardsMessage = document.getElementById("rewardsMessage");
        if (rewardsMessage) rewardsMessage.textContent = "Points are saved for a future order.";
        if (cartItemsElement) {
            cartItemsElement.innerHTML = '<div class="empty-cart"><h2>Thank you for your order!</h2><p>Your demo order has been placed successfully.</p><a class="btn" href="services.html">Explore the Menu</a></div>';
        }
        const subtotalElement = document.getElementById("cartSubtotal");
        const totalElement = document.getElementById("cartTotal");
        if (subtotalElement) subtotalElement.textContent = formatPrice(0);
        if (totalElement) totalElement.textContent = formatPrice(0);
        if (deliveryFeeElement) deliveryFeeElement.textContent = formatPrice(0);
        const discountElement = document.getElementById("cartDiscount");
        if (discountElement) discountElement.textContent = formatPrice(0);
        const couponMessage = document.getElementById("couponMessage");
        if (couponMessage) couponMessage.textContent = "";
        updateLoyaltyDisplay(0);

        message.textContent = "Thank you! Order " + orderNumber + " placed using " + paymentMethod + ". You earned " + earnedPoints + " Cozy Rewards points. Your new balance is " + newBalance + " points. Use the order number below to track it.";
        const trackingInput = document.getElementById("trackingNumber");
        if (trackingInput) trackingInput.value = orderNumber;
        const trackingForm = document.getElementById("trackingForm");
        if (trackingForm) trackingForm.requestSubmit();
        message.className = "form-message success";

    });

}


// ================= CUSTOMER REVIEWS =================

const REVIEWS_KEY = "cozyCoffeeReviews";
const reviewForm = document.getElementById("reviewForm");

function getReviews() {
    try {
        const reviews = JSON.parse(localStorage.getItem(REVIEWS_KEY));
        return Array.isArray(reviews) ? reviews : [];
    } catch (error) {
        return [];
    }
}

function renderReviews() {
    const list = document.getElementById("reviewsList");
    if (!list) return;

    const reviews = getReviews();
    const averageElement = document.getElementById("reviewAverage");
    const averageStars = document.getElementById("reviewAverageStars");
    const countElement = document.getElementById("reviewCount");

    if (reviews.length === 0) {
        list.innerHTML = '<p class="no-reviews">Be the first to leave a review!</p>';
        if (averageElement) averageElement.textContent = "—";
        if (averageStars) averageStars.textContent = "☆☆☆☆☆";
        if (countElement) countElement.textContent = "No reviews yet";
        return;
    }

    const average = reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length;
    if (averageElement) averageElement.textContent = average.toFixed(1) + " / 5";
    if (averageStars) averageStars.textContent = "★".repeat(Math.round(average)) + "☆".repeat(5 - Math.round(average));
    if (countElement) countElement.textContent = reviews.length + (reviews.length === 1 ? " review" : " reviews");

    list.replaceChildren();
    reviews.slice().reverse().forEach(review => {
        const card = document.createElement("article");
        card.className = "review-card";

        const name = document.createElement("h4");
        name.textContent = review.name;

        const stars = document.createElement("span");
        stars.className = "review-stars";
        stars.textContent = "★".repeat(review.rating) + "☆".repeat(5 - review.rating);
        stars.setAttribute("aria-label", review.rating + " out of 5 stars");

        const comment = document.createElement("p");
        comment.textContent = review.comment;
        const date = document.createElement("small");
        date.className = "review-date";
        date.textContent = review.createdAt ? new Date(review.createdAt).toLocaleDateString() : "Customer review";

        card.append(name, stars, comment, date);
        list.appendChild(card);
    });
}

if (reviewForm) {
    reviewForm.addEventListener("submit", event => {
        event.preventDefault();

        const name = document.getElementById("reviewName").value.trim();
        const rating = Number(document.getElementById("reviewRating").value);
        const comment = document.getElementById("reviewText").value.trim();
        const message = document.getElementById("reviewMessage");

        if (!name || !comment || rating < 1 || rating > 5) {
            message.textContent = "Please complete all review fields.";
            message.className = "form-message error";
            return;
        }

        const reviews = getReviews();
        reviews.push({ name, rating, comment, createdAt: new Date().toISOString() });
        localStorage.setItem(REVIEWS_KEY, JSON.stringify(reviews));

        reviewForm.reset();
        message.textContent = "Thank you! Your review has been added.";
        message.className = "form-message success";
        renderReviews();
    });

    renderReviews();
}


// ================= ORDER TRACKING =================


function getOrders() {
    try {
        const orders = JSON.parse(localStorage.getItem(ORDERS_KEY));
        return Array.isArray(orders) ? orders : [];
    } catch (error) {
        return [];
    }
}

const trackingForm = document.getElementById("trackingForm");
if (trackingForm) {
    trackingForm.addEventListener("submit", event => {
        event.preventDefault();
        const orderNumber = document.getElementById("trackingNumber").value.trim().toUpperCase();
        const result = document.getElementById("trackingResult");
        const order = getOrders().find(item => item.orderNumber.toUpperCase() === orderNumber);

        if (!order) {
            result.innerHTML = '<p class="tracking-error">We could not find this order. Check the number and try again on the same browser where you placed it.</p>';
            return;
        }

        const date = new Date(order.createdAt).toLocaleString();
        const itemsHtml = order.items.map(item =>
            '<li>' + escapeTrackingText(item.name) + ' × ' + item.quantity + '</li>'
        ).join("");

        result.innerHTML =
            '<div class="tracking-card">' +
                '<div class="tracking-card-heading"><div><span class="tracking-label">ORDER NUMBER</span><h3>' + order.orderNumber + '</h3></div><span class="tracking-status">Order Received</span></div>' +
                '<p class="tracking-date">Placed: ' + date + '</p>' +
                '<div class="tracking-progress"><div class="tracking-step active"><span>1</span><strong>Received</strong></div><div class="tracking-step"><span>2</span><strong>Preparing</strong></div><div class="tracking-step"><span>3</span><strong>On the way</strong></div><div class="tracking-step"><span>4</span><strong>Delivered</strong></div></div>' +
                '<h4>Order items</h4><ul>' + itemsHtml + '</ul>' +
                '<p class="tracking-total">Delivery: ' + formatPrice(order.deliveryFee || 0) + '</p>' +
                '<p>Payment method: ' + escapeTrackingText(order.paymentMethod || "Not specified") + '</p>' +
                '<p class="tracking-total">Order total: <strong>' + formatPrice(order.total) + '</strong></p>' +
                '<p class="tracking-demo-note">Your order is recorded as received in this demo. The later stages need a real order-management system to update.</p>' +
            '</div>';
    });
}

function escapeTrackingText(value) {
    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    }[character]));
}

 
// ================= PROMO CODES =================

function getActiveCoupon() {
    return (localStorage.getItem(COUPON_KEY) || "").toUpperCase();
}

function calculateDiscount(subtotal, coupon) {
    if (coupon === "COZY10") return Math.round(subtotal * 0.10);
    if (coupon === "COZY15" && subtotal >= 200) return Math.round(subtotal * 0.15);
    return 0;
}

// Redeem Cozy Rewards: 100 points = EGP 20
function getRewardsRedemption(subtotal) {
    const toggle = document.getElementById("redeemPoints");
    const available = Math.floor(getLoyaltyPoints() / 100) * 100;
    const maxBySubtotal = Math.floor(Math.max(0, subtotal) / 20) * 100;
    const points = toggle && toggle.checked ? Math.min(available, maxBySubtotal) : 0;
    return { points, discount: (points / 100) * 20 };
}


const couponForm = document.getElementById("couponForm");
if (couponForm) {
    const couponInput = document.getElementById("couponCode");
    const couponMessage = document.getElementById("couponMessage");
    const savedCoupon = getActiveCoupon();
    if (savedCoupon && couponInput) couponInput.value = savedCoupon;

    couponForm.addEventListener("submit", event => {
        event.preventDefault();
        const code = couponInput.value.trim().toUpperCase();
        const subtotal = getCart().reduce((sum, item) => sum + Number(item.price) * Number(item.quantity), 0);

        if (code === "COZY10") {
            localStorage.setItem(COUPON_KEY, code);
            couponMessage.textContent = "Success! 10% discount applied.";
            couponMessage.className = "coupon-message success";
        } else if (code === "COZY15" && subtotal >= 200) {
            localStorage.setItem(COUPON_KEY, code);
            couponMessage.textContent = "Great! 15% discount applied.";
            couponMessage.className = "coupon-message success";
        } else if (code === "COZY15") {
            localStorage.removeItem(COUPON_KEY);
            couponMessage.textContent = "COZY15 is valid on orders of EGP 200 or more.";
            couponMessage.className = "coupon-message error";
        } else {
            localStorage.removeItem(COUPON_KEY);
            couponMessage.textContent = "Invalid promo code. Please try COZY10 or COZY15.";
            couponMessage.className = "coupon-message error";
        }

        const couponDiscount = calculateDiscount(subtotal, getActiveCoupon());
        const rewards = getRewardsRedemption(Math.max(0, subtotal - couponDiscount));
        const discount = couponDiscount + rewards.discount;
        const discountElement = document.getElementById("cartDiscount");
        const totalElement = document.getElementById("cartTotal");
        if (discountElement) discountElement.textContent = "-" + formatPrice(discount);
        if (totalElement) totalElement.textContent = formatPrice(Math.max(0, subtotal - discount) + getDeliveryFee());
        updateLoyaltyDisplay(Math.max(0, subtotal - discount));
    });
}


// ================= COZY COFFEE ENHANCEMENTS =================
const FAVORITES_KEY = "cozyCoffeeFavorites";
const THEME_KEY = "cozyCoffeeTheme";
function readFavorites(){ try { const value=JSON.parse(localStorage.getItem(FAVORITES_KEY)); return Array.isArray(value)?value:[]; } catch(e){ return []; } }
function saveFavorites(items){ localStorage.setItem(FAVORITES_KEY, JSON.stringify(items)); }
function applyTheme(theme){
    document.body.classList.toggle("dark-mode", theme === "dark");
    const toggle=document.getElementById("themeToggle");
    if(toggle){ toggle.textContent=theme==="dark"?"☀️":"🌙"; toggle.setAttribute("aria-label",theme==="dark"?"Switch to light mode":"Switch to dark mode"); }
}
const header=document.querySelector(".site-header");
if(header && !document.getElementById("themeToggle")){
    const toggle=document.createElement("button"); toggle.id="themeToggle"; toggle.className="theme-toggle"; toggle.type="button"; toggle.title="Toggle dark mode"; toggle.addEventListener("click",()=>{ const next=document.body.classList.contains("dark-mode")?"light":"dark"; localStorage.setItem(THEME_KEY,next); applyTheme(next); }); header.appendChild(toggle);
}
applyTheme(localStorage.getItem(THEME_KEY)||"light");

// Search, offers and favorites on the menu page
const menuCards=[...document.querySelectorAll(".menu-grid .coffee-card")];
if(menuCards.length){
    const hero=document.querySelector(".page-hero");
    if(hero){
        const tools=document.createElement("section"); tools.className="menu-tools section";
        tools.innerHTML='<div class="menu-tools-inner"><label for="menuSearch">Find your favorite</label><input id="menuSearch" type="search" placeholder="Search coffee, breakfast, juice..." autocomplete="off"><button type="button" class="btn btn-outline" id="favoritesFilter">♡ Show Favorites</button></div><p class="menu-result-count" id="menuResultCount" aria-live="polite"></p>';
        hero.insertAdjacentElement("afterend",tools);
        const offer=document.createElement("section"); offer.className="menu-offer"; offer.innerHTML='<div><span>COZY SPECIAL</span><h2>A little treat with every order</h2><p>Use <strong>COZY10</strong> for 10% off, or <strong>COZY15</strong> for 15% off orders over EGP 200.</p><a class="btn" href="cart.html">Shop the offers</a></div>';
        tools.insertAdjacentElement("afterend",offer);
    }
    const search=document.getElementById("menuSearch"), filter=document.getElementById("favoritesFilter"), count=document.getElementById("menuResultCount");
    let favoritesOnly=false;
    menuCards.forEach(card=>{
        const title=card.querySelector("h3")?.textContent.trim()||"";
        const button=card.querySelector(".add-cart-btn");
        const id=button?.dataset.id||title.toLowerCase().replace(/[^a-z0-9]+/g,"-");
        const favorite=document.createElement("button"); favorite.type="button"; favorite.className="favorite-toggle"; favorite.dataset.favoriteId=id; favorite.setAttribute("aria-label","Add "+title+" to favorites"); favorite.textContent=readFavorites().includes(id)?"♥":"♡";
        favorite.classList.toggle("is-favorite",readFavorites().includes(id));
        card.appendChild(favorite);
    });
    function updateMenu(){
        const query=(search?.value||"").trim().toLowerCase(); let shown=0; const favorites=readFavorites();
        menuCards.forEach(card=>{
            const title=card.querySelector("h3")?.textContent.toLowerCase()||"";
            const description=card.querySelector(".card-body p")?.textContent.toLowerCase()||"";
            const button=card.querySelector(".add-cart-btn"); const id=button?.dataset.id||"";
            const visible=(!query||(title+" "+description).includes(query))&&(!favoritesOnly||favorites.includes(id));
            card.hidden=!visible; if(visible)shown++;
            const fav=card.querySelector(".favorite-toggle"); if(fav){fav.textContent=favorites.includes(id)?"♥":"♡";fav.classList.toggle("is-favorite",favorites.includes(id));}
        });
        if(count)count.textContent=shown+" menu item"+(shown===1?"":"s")+" found";
        if(filter){filter.textContent=favoritesOnly?"♡ Show All Items":"♥ Show Favorites";filter.classList.toggle("active-filter",favoritesOnly);}
    }
    search?.addEventListener("input",updateMenu);
    filter?.addEventListener("click",()=>{favoritesOnly=!favoritesOnly;updateMenu();});
    document.addEventListener("click",event=>{
        const fav=event.target.closest(".favorite-toggle"); if(!fav)return;
        const id=fav.dataset.favoriteId; const items=readFavorites(); const next=items.includes(id)?items.filter(x=>x!==id):[...items,id]; saveFavorites(next); updateMenu();
    });
    updateMenu();
}

// Detailed order history with reorder and track actions
const trackingSection=document.getElementById("orderTracking");
if(trackingSection){
    const history=document.createElement("section"); history.className="section order-history-section"; history.innerHTML='<div class="section-heading"><p class="eyebrow">YOUR COZY MOMENTS</p><h2>Order History</h2><p>Review previous orders or add the same items to your cart again.</p></div><div id="orderHistoryList" class="order-history-list"></div>';
    trackingSection.insertAdjacentElement("afterend",history);
    const target=document.getElementById("orderHistoryList");
    const renderOrderHistory=()=>{
        const orders=getOrders();
        if(!orders.length){target.innerHTML='<p class="no-reviews">Your order history will appear here after checkout.</p>';return;}
        target.replaceChildren();
        orders.slice().reverse().forEach(order=>{
            const card=document.createElement("article");card.className="history-card history-card-detailed";
            const heading=document.createElement("div");heading.className="history-card-heading";
            const title=document.createElement("strong");title.textContent=order.orderNumber;
            const date=document.createElement("p");date.textContent=new Date(order.createdAt).toLocaleString();
            heading.append(title,date);
            const items=document.createElement("ul");items.className="history-items";
            (order.items||[]).forEach(item=>{const li=document.createElement("li");li.textContent=item.name+" × "+item.quantity;items.appendChild(li);});
            const total=document.createElement("strong");total.className="history-total";total.textContent=formatPrice(order.total);
            const status=document.createElement("span");status.className="tracking-status";status.textContent=order.status==="received"?"Order received":order.status;
            const actions=document.createElement("div");actions.className="history-actions";
            const track=document.createElement("button");track.type="button";track.className="btn history-track-btn";track.textContent="Track order";track.dataset.trackOrder=order.orderNumber;
            const reorder=document.createElement("button");reorder.type="button";reorder.className="btn btn-outline history-reorder-btn";reorder.textContent="Order again";reorder.dataset.reorder=order.orderNumber;
            actions.append(track,reorder);card.append(heading,items,total,status,actions);target.appendChild(card);
        });
    };
    renderOrderHistory();
    target.addEventListener("click",event=>{
        const track=event.target.closest("[data-track-order]");
        const reorder=event.target.closest("[data-reorder]");
        if(track){
            const input=document.getElementById("trackingNumber");
            if(input){input.value=track.dataset.trackOrder;document.getElementById("trackingForm")?.requestSubmit();document.getElementById("trackingResult")?.scrollIntoView({behavior:"smooth",block:"center"});}
        }
        if(reorder){
            const order=getOrders().find(item=>item.orderNumber===reorder.dataset.reorder);
            if(!order)return;
            const cart=getCart();
            (order.items||[]).forEach(item=>{
                const found=cart.find(entry=>entry.id===(item.id||item.name));
                if(found)found.quantity+=Number(item.quantity)||1;
                else cart.push({id:item.id||item.name,name:item.name,price:Number(item.price)||0,image:item.image||"",quantity:Number(item.quantity)||1});
            });
            saveCart(cart);
            reorder.textContent="Added ✓";
            setTimeout(()=>{window.location.href="cart.html";},450);
        }
    });
}
const cartSummary=document.querySelector(".cart-summary");
if(cartSummary && !document.getElementById("whatsappOrderBtn")){
    const share=document.createElement("button"); share.type="button"; share.id="whatsappOrderBtn"; share.className="btn whatsapp-order-btn"; share.textContent="Share Order on WhatsApp";
    share.addEventListener("click",()=>{
        const cart=getCart(); if(!cart.length){const msg=document.getElementById("checkoutMessage");if(msg){msg.textContent="Your cart is empty.";msg.className="form-message error";}return;}
        const lines=cart.map(item=>item.name+" x "+item.quantity+" — "+formatPrice(item.price*item.quantity));
        const subtotal=cart.reduce((sum,item)=>sum+Number(item.price)*Number(item.quantity),0);
        const textMessage=["Hello Cozy Coffee! I'd like to order:",...lines,"Subtotal: "+formatPrice(subtotal),"Please contact me to confirm delivery and payment."].join("\n");
        window.open("https://wa.me/?text="+encodeURIComponent(textMessage),"_blank","noopener");
    });
    const checkout=document.getElementById("checkoutBtn"); if(checkout) checkout.insertAdjacentElement("afterend",share);
}


// Apply a promo code passed from the Offers page
const offerCode = new URLSearchParams(window.location.search).get("coupon");
if (offerCode && couponForm) {
    const normalizedOfferCode = offerCode.trim().toUpperCase();
    const couponInput = document.getElementById("couponCode");
    if (couponInput && ["COZY10", "COZY15"].includes(normalizedOfferCode)) {
        couponInput.value = normalizedOfferCode;
        couponForm.requestSubmit();
        document.getElementById("couponForm")?.scrollIntoView({behavior:"smooth",block:"center"});
    }
}

/* English / Arabic language switch */
(function(){
 const dict={"Home":"الرئيسية","About":"من نحن","Menu":"القائمة","Contact":"اتصل بنا","Cart 🛒":"السلة 🛒","Offers 🎁":"العروض 🎁","Add to Cart":"أضف إلى السلة","Order History":"سجل الطلبات","Track order":"تتبع الطلب","Order again":"اطلب مرة أخرى","Cozy Offers":"عروض كوزي","Offers Made for You":"عروض مخصصة لك","Use this offer":"استخدم العرض","View my rewards":"شاهد نقاطي","How to use an offer":"كيفية استخدام العرض","Subtotal":"المجموع الفرعي","Delivery":"التوصيل","Total":"الإجمالي","Checkout":"إتمام الطلب","Name":"الاسم","Email":"البريد الإلكتروني","Phone":"رقم الهاتف","Message":"الرسالة","Send Message":"إرسال الرسالة","Write a Review":"اكتب تقييمك","Customer Reviews":"آراء العملاء","Your Name":"اسمك","Your Review":"تقييمك","Desserts":"الحلويات","Drinks":"المشروبات","Breakfast":"الفطار","Sandwiches & Bakery":"السندوتشات والمخبوزات","New & Iced Drinks":"مشروبات جديدة ومثلجة","Search menu...":"ابحث في القائمة...","Share Order on WhatsApp":"شارك الطلب عبر واتساب","Made with love and coffee.":"صُنع بحب وقهوة.","Our Menu":"قائمتنا","Coffee & Classics":"القهوة والكلاسيكيات","Espresso":"إسبريسو","Cappuccino":"كابتشينو","House Special":"مشروبنا المميز","Freshly Roasted Beans":"حبوب قهوة محمصة طازجًا","Slow Brew":"قهوة محضرة على مهل","Daily Latte":"لاتيه اليوم","Breakfast Meals":"وجبات الفطار","Chicken Breakfast Wrap":"راب الدجاج للفطار","Egg & Cheese Toast":"توست بالبيض والجبنة","Classic Pancakes":"بان كيك كلاسيك","Turkey & Cheese Croissant":"كرواسون بالتركي والجبنة","Avocado Egg Toast":"توست الأفوكادو والبيض","Butter Croissant & Jam":"كرواسون بالزبدة والمربى","More Drinks":"مشروبات إضافية","Iced Matcha Latte":"ماتشا لاتيه مثلج","Chocolate Mocha":"موكا بالشوكولاتة","Strawberry Frappe":"فرابيه الفراولة","Hot Chocolate":"شوكولاتة ساخنة","Fresh Juices":"عصائر طازجة","Fresh Orange Juice":"عصير برتقال فريش","Mango Juice":"عصير مانجو","Classic Lemonade":"ليمونادة كلاسيك","Watermelon Juice":"عصير بطيخ","Tuna Melt Toastie":"توست تونة بالجبنة","Crispy Chicken Panini":"بانيني بالدجاج المقرمش","Classic French Toast":"فرنش توست كلاسيك","Belgian Waffles":"وافل بلجيكي","Iced Caramel Latte":"آيس كراميل لاتيه","Pistachio Latte":"لاتيه بالفستق","Peach Iced Tea":"شاي مثلج بالخوخ","Mango Smoothie":"سموذي مانجو","Vanilla Milkshake":"ميلك شيك فانيليا","Berry Cheesecake":"تشيز كيك بالتوت","Chocolate Brownie":"براوني بالشوكولاتة","Chocolate Fudge Cake":"كيكة شوكولاتة فادج","Chocolate Cookies":"كوكيز بالشوكولاتة","Classic Tiramisu":"تيراميسو كلاسيك","A CUP FOR EVERY MOOD":"فنجان يناسب كل مزاج","Find your new favorite.":"اكتشف مشروبك المفضل الجديد.","FRESHLY MADE":"محضر طازجًا","Your cozy favorites, made with care.":"اختياراتك المفضلة، محضرة بعناية.","A short, intense shot with a rich aroma and golden crema.":"جرعة إسبريسو مركزة برائحة غنية وكريما ذهبية.","Espresso, steamed milk, and a soft foam top.":"إسبريسو مع حليب مبخر وطبقة رغوة ناعمة.","Our signature cozy blend, served chilled with caramel notes.":"خلطتنا المميزة، تقدم باردة مع لمسات الكراميل.","Rich coffee beans selected for a lovely aroma.":"حبوب قهوة غنية مختارة لرائحتها المميزة.","A smooth, carefully brewed cup for a slower coffee moment.":"قهوة ناعمة محضرة بعناية للحظات هادئة.","Comforting espresso and silky milk in every sip.":"إسبريسو دافئ وحليب ناعم في كل رشفة.","GOOD MORNING":"صباح الخير","Fresh, filling breakfast favorites to start your day right.":"اختيارات فطار طازجة ومشبعة لبداية يوم جميل.","Grilled chicken, scrambled eggs, cheddar cheese and fresh vegetables wrapped in a warm tortilla.":"دجاج مشوي وبيض مخفوق وجبنة شيدر وخضروات طازجة داخل خبز تورتيلا دافئ.","Fluffy scrambled eggs with melted cheese in toasted bread.":"بيض مخفوق هش مع جبنة ذائبة داخل خبز محمص.","Three soft pancakes served with honey and seasonal fruit.":"ثلاث قطع بان كيك هشة تقدم مع العسل وفاكهة الموسم.","Buttery croissant filled with turkey slices, cheese and lettuce.":"كرواسون بالزبدة محشو بشرائح التركي والجبنة والخس.","Toasted sourdough topped with creamy avocado and a fried egg.":"خبز ساوردو محمص مع أفوكادو كريمي وبيضة مقلية.","A freshly baked butter croissant served with jam and butter.":"كرواسون زبدة مخبوز طازجًا يقدم مع المربى والزبدة.","SOMETHING NEW TO SIP":"مشروبات جديدة لتجربتها","Colorful, creamy, and made for your coffee moment.":"مشروبات كريمية ومنعشة تضيف لمسة مميزة ليومك.","Earthy matcha blended with cold milk and ice.":"ماتشا بنكهتها الغنية ممزوجة بالحليب البارد والثلج.","Espresso and rich chocolate finished with whipped cream.":"إسبريسو وشوكولاتة غنية مع كريمة مخفوقة.","A cool, creamy strawberry blend with a fruity finish.":"مزيج فراولة بارد وكريمي بنكهة فاكهية.","Warm, velvety chocolate topped with soft marshmallows.":"شوكولاتة دافئة وناعمة مغطاة بمارشميلو طري.","FRESH & FRUITY":"طازج وفاكهي","Refreshing fruit favorites, freshly made for you.":"اختيارات فاكهة منعشة محضرة طازجة لك.","Freshly squeezed oranges with a naturally sweet, citrusy taste.":"برتقال معصور طازجًا بطعم حمضي حلو طبيعي.","Thick and delicious mango juice made with ripe mangoes.":"عصير مانجو كثيف ولذيذ محضر من مانجو ناضجة.","A refreshing mix of lemon, cool water, and a touch of sweetness.":"مزيج منعش من الليمون والماء البارد ولمسة من الحلاوة.","Light, naturally sweet watermelon blended until perfectly smooth.":"بطيخ خفيف وحلو طبيعيًا مخلوط حتى يصبح ناعمًا.","FRESHLY PREPARED":"محضر طازجًا","Fresh bites made for your coffee break.":"وجبات خفيفة طازجة تناسب استراحة قهوتك.","Golden toasted bread filled with creamy tuna, melted cheddar and a hint of herbs.":"خبز محمص ذهبي محشو بالتونة الكريمية وجبنة الشيدر الذائبة ولمسة من الأعشاب.","Golden toasted panini filled with crispy chicken and melted cheese.":"بانيني محمص ذهبي محشو بالدجاج المقرمش والجبنة الذائبة.","Thick golden toast with cinnamon, honey and fresh berries.":"توست سميك ذهبي بالقرفة والعسل والتوت الطازج.","Warm fluffy waffles served with strawberries and chocolate drizzle.":"وافل دافئ وهش يقدم مع الفراولة وخطوط من الشوكولاتة.","COZY SIGNATURES":"اختيارات كوزي المميزة","Discover a refreshing new favorite.":"اكتشف مشروبك المنعش المفضل.","Chilled espresso with milk, ice and smooth caramel.":"إسبريسو بارد مع الحليب والثلج والكراميل الناعم.","Espresso and creamy milk with a rich pistachio flavor.":"إسبريسو وحليب كريمي بنكهة الفستق الغنية.","Refreshing black tea shaken with peach and ice.":"شاي أسود منعش مخفوق مع الخوخ والثلج.","A thick, creamy blend of ripe mango and chilled milk.":"مزيج كثيف وكريمي من المانجو الناضجة والحليب البارد.","Classic cold vanilla milkshake topped with a light creamy finish.":"ميلك شيك فانيليا بارد وكلاسيكي بلمسة كريمية خفيفة.","A LITTLE SOMETHING SWEET":"شيء حلو صغير","The perfect treat to enjoy with your favorite drink.":"حلوى مثالية للاستمتاع بها مع مشروبك المفضل.","Creamy cheesecake with a buttery base and berry topping.":"تشيز كيك كريمي بقاعدة زبدية وطبقة من التوت.","Rich chocolate brownie served with a scoop of vanilla ice cream.":"براوني شوكولاتة غني يقدم مع كرة آيس كريم فانيليا.","Moist chocolate layers covered with rich chocolate ganache.":"طبقات كيك شوكولاتة طرية مغطاة بجناش شوكولاتة غني.","Soft-baked cookies filled with generous chocolate chips.":"كوكيز طرية مخبوزة ومحشوة بقطع وفيرة من الشوكولاتة.","Layers of coffee-soaked biscuits and smooth mascarpone cream.":"طبقات من البسكويت المشرب بالقهوة وكريمة الماسكاربوني الناعمة.","Your Coffee Moment Starts Here.":"لحظتك مع القهوة تبدأ هنا.","A little coffee, a lot of comfort.":"قليل من القهوة وكثير من الراحة.","Our Favorites":"اختياراتنا المفضلة","What Our Customers Say":"ماذا يقول عملاؤنا","Enjoy Your Coffee Moment.":"استمتع بلحظتك مع القهوة.","Have a question?":"لديك سؤال؟","Our Story":"قصتنا","Made for slow mornings and good conversations.":"صُنعت لصباح هادئ وأحاديث جميلة.","The Cozy Coffee feeling":"أجواء كوزي كوفي","Made with care":"محضر بعناية","Quality coffee":"قهوة بجودة عالية","Warm welcome":"ترحيب دافئ","Contact Us":"تواصل معنا","Let's talk coffee.":"دعنا نتحدث عن القهوة.","Send a Message":"أرسل رسالة","Shopping Cart":"سلة التسوق","Order Summary":"ملخص الطلب","Delivery Details":"تفاصيل التوصيل","Special Offers":"عروض خاصة","Cozy Rewards":"مكافآت كوزي","Payment Method":"طريقة الدفع","Track Your Order":"تتبع طلبك","Review your order before checkout.":"راجع طلبك قبل إتمام الشراء.","Choose Cairo or Giza to calculate delivery.":"اختر القاهرة أو الجيزة لحساب رسوم التوصيل.","Use a promo code and enjoy a little extra comfort.":"استخدم كود خصم واستمتع بمزايا إضافية.","Choose how you would like to pay.":"اختر طريقة الدفع المناسبة لك.","Enter your order number to check its current status.":"أدخل رقم طلبك لمعرفة حالته الحالية.","SAY HELLO":"يسعدنا تواصلك","YOUR COFFEE, YOUR WAY":"قهوتك، بطريقتك","EXCLUSIVE SAVINGS":"خصومات حصرية","A LITTLE EXTRA JOY":"جرعة إضافية من السعادة","Order received":"تم استلام الطلب","Preparing":"قيد التحضير","On the Way":"في الطريق","Delivered":"تم التوصيل","Apply":"تطبيق","Remove":"إزالة","Continue Shopping":"متابعة التسوق","Your cart is empty":"سلتك فارغة","Select your rating":"اختر تقييمك","Submit Review":"إرسال التقييم","Choose a payment method":"اختر طريقة الدفع","Open menu":"فتح القائمة","Switch language":"تغيير اللغة","Your name":"اسمك","01XXXXXXXXX":"01XXXXXXXXX","Street, building, floor, apartment":"الشارع، المبنى، الدور، الشقة","Enter code":"أدخل كود الخصم","Example: CC-123456":"مثال: CC-123456","Enter your name":"أدخل اسمك","Enter your email":"أدخل بريدك الإلكتروني","Write your message...":"اكتب رسالتك...","Enter your order number":"أدخل رقم الطلب","Search menu...":"ابحث في القائمة..."};
 const key="cozyCoffeeLanguage";let lang=localStorage.getItem(key)||"en";
 const btn=document.getElementById("languageToggle");
 const walk=(node,toAr)=>{const w=document.createTreeWalker(node,NodeFilter.SHOW_TEXT);const arr=[];while(w.nextNode())arr.push(w.currentNode);arr.forEach(n=>{let t=n.nodeValue.trim();if(!t)return;if(toAr&&dict[t]){n.__en=t;n.nodeValue=n.nodeValue.replace(t,dict[t]);}else if(!toAr&&n.__en){n.nodeValue=n.nodeValue.replace(t,n.__en);delete n.__en;}else if(!toAr){const pair=Object.entries(dict).find(x=>x[1]===t);if(pair)n.nodeValue=n.nodeValue.replace(t,pair[0]);}});};
 const apply=()=>{document.documentElement.lang=lang;document.documentElement.dir=lang==="ar"?"rtl":"ltr";document.body.classList.toggle("arabic-language",lang==="ar");walk(document.body,lang==="ar");document.querySelectorAll("[placeholder],[aria-label],[title]").forEach(el=>["placeholder","aria-label","title"].forEach(attr=>{const value=el.getAttribute(attr);if(!value)return;if(lang==="ar"&&dict[value]){if(!el.dataset["en"+attr])el.dataset["en"+attr]=value;el.setAttribute(attr,dict[value]);}else if(lang==="en"&&el.dataset["en"+attr]){el.setAttribute(attr,el.dataset["en"+attr]);delete el.dataset["en"+attr];}}));if(btn)btn.textContent=lang==="ar"?"English":"العربية";};
 if(btn)btn.addEventListener("click",()=>{lang=lang==="en"?"ar":"en";localStorage.setItem(key,lang);apply();});
 apply();
})();
