/* ==========================================================================
   PRODUCT DATA
   ========================================================================== */
const PRODUCTS = [
    {
        id: "prod-1",
        title: "Zenith Quantum Chronograph",
        category: "wearables",
        originalPrice: 4999.00,
        rating: 4.9,
        reviewsCount: 384,
        image: "assets/quantum_chronograph.jpg",
        overlayImage: "assets/quantum_chronograph.jpg", // can reuse same image for overlay
        isARFace: false, // AR overlay category
        description: "A mechanical-digital luxury hybrid watch featuring a carbon fiber casing with glowing cyber-circuits. Displays time, heart rate, quantum fluctuations, and current satisfaction score in real-time. Pre-approved for infinite free gratification."
    },
    {
        id: "prod-2",
        title: "Nova Cyberpunk Gaming Chair",
        category: "living",
        originalPrice: 1299.00,
        rating: 4.8,
        reviewsCount: 512,
        image: "assets/cyberpunk_chair.jpg",
        overlayImage: "assets/cyberpunk_chair.jpg",
        isARFace: false,
        description: "Ergonomic gaming throne with integrated fiber-optic LED lining. Features memory foam back padding, adjustable armrests, and dynamic lumbar support. Synthesized audio speakers built in the headrest for complete relaxation."
    },
    {
        id: "prod-3",
        title: "Aegis Holographic Smart Glasses",
        category: "wearables",
        originalPrice: 2499.00,
        rating: 4.7,
        reviewsCount: 228,
        image: "assets/smart_glasses.jpg",
        overlayImage: "assets/smart_glasses.jpg",
        isARFace: true, // overlays on face
        description: "Ultra-thin, lightweight titanium smart glasses displaying a floating holographic HUD. Projects maps, notifications, schedule, and daily positive affirmations in front of your eyes. Complete hands-free design."
    },
    {
        id: "prod-4",
        title: "Vortex Anti-Gravity Hoverboard",
        category: "hitech",
        originalPrice: 3699.00,
        rating: 4.9,
        reviewsCount: 417,
        image: "assets/hoverboard.jpg",
        overlayImage: "assets/hoverboard.jpg",
        isARFace: false,
        description: "Magnetic levitation deck floating 10cm above any floor. Powered by dual-core micro-thrusters with green neon safety stabilizers. Experience frictionless motion and gliding bliss without any energy loss."
    }
];

/* ==========================================================================
   APPLICATION STATE
   ========================================================================== */
const state = {
    cart: [],
    orders: [],
    activeView: "view-home",
    selectedProductId: null,
    dopamineLevel: 50,
    searchQuery: "",
    activeCategory: "all",
    arOverlay: {
        scale: 1,
        rotation: 0,
        x: 100,
        y: 150,
        dragging: false,
        dragStart: { x: 0, y: 0 }
    }
};

/* ==========================================================================
   INITIALIZATION
   ========================================================================== */
document.addEventListener("DOMContentLoaded", () => {
    initClock();
    initDopamineMeter();
    renderProducts();
    setupNavigation();
    setupSearch();
    setupCartActions();
    setupRufusChat();
    setupVisualSearch();
    setupVoiceSearch();
    setupArViewer();
    setupSwipeBuy();

    // Check query params or just default to home
    navigateTo("view-home");
});

/* ==========================================================================
   CLOCK & MOCK STATUS BAR
   ========================================================================== */
function initClock() {
    const timeElement = document.getElementById("status-time");
    const updateClock = () => {
        const now = new Date();
        let hours = now.getHours();
        let minutes = now.getMinutes();
        hours = hours < 10 ? "0" + hours : hours;
        minutes = minutes < 10 ? "0" + minutes : minutes;
        timeElement.textContent = `${hours}:${minutes}`;
    };
    updateClock();
    setInterval(updateClock, 60000);
}

/* ==========================================================================
   DOPAMINE LEVEL METER
   ========================================================================== */
function initDopamineMeter() {
    const fill = document.getElementById("dopamine-fill");
    const text = document.getElementById("dopamine-value");

    const updateUI = () => {
        fill.style.width = `${state.dopamineLevel}%`;
        text.textContent = `${state.dopamineLevel}%`;
        
        // Add pulse effect if full
        if (state.dopamineLevel >= 90) {
            fill.parentElement.classList.add("orange-glow");
        } else {
            fill.parentElement.classList.remove("orange-glow");
        }
    };

    // Decay over time
    setInterval(() => {
        if (state.dopamineLevel > 10) {
            adjustDopamine(-1);
        }
    }, 4000);

    window.adjustDopamine = (amount) => {
        state.dopamineLevel = Math.min(100, Math.max(0, state.dopamineLevel + amount));
        updateUI();
    };

    updateUI();
}

/* ==========================================================================
   NAVIGATION ENGINE
   ========================================================================== */
function setupNavigation() {
    // Bottom tabs nav
    const tabs = document.querySelectorAll(".nav-tab");
    tabs.forEach(tab => {
        tab.addEventListener("click", () => {
            const target = tab.getAttribute("data-target");
            if (target) {
                // If clicked Rufus tab, we open the drawer instead of switching page
                if (tab.id === "open-rufus-tab") {
                    openRufus();
                    return;
                }
                
                tabs.forEach(t => t.classList.remove("active"));
                tab.classList.add("active");
                navigateTo(target);
            }
        });
    });

    // Back to shopping button
    document.getElementById("detail-back-btn").addEventListener("click", () => {
        navigateTo("view-home");
    });
}

function navigateTo(viewId) {
    state.activeView = viewId;
    
    // Hide all screens
    const screens = document.querySelectorAll(".view-screen");
    screens.forEach(screen => screen.classList.remove("active"));
    
    // Show active screen
    const activeScreen = document.getElementById(viewId);
    if (activeScreen) {
        activeScreen.classList.add("active");
        activeScreen.scrollIntoView({ behavior: "smooth", block: "start" });
    }

    // Custom view actions
    if (viewId === "view-cart") {
        renderCart();
    } else if (viewId === "view-orders") {
        renderOrders();
    }
}

/* ==========================================================================
   PRODUCT GRID RENDERING
   ========================================================================== */
function renderProducts() {
    const container = document.getElementById("products-container");
    container.innerHTML = "";

    const filtered = PRODUCTS.filter(prod => {
        const matchesCategory = state.activeCategory === "all" || prod.category === state.activeCategory;
        const matchesSearch = prod.title.toLowerCase().includes(state.searchQuery.toLowerCase()) || 
                              prod.description.toLowerCase().includes(state.searchQuery.toLowerCase());
        return matchesCategory && matchesSearch;
    });

    if (filtered.length === 0) {
        container.innerHTML = `<div class="empty-products" style="grid-column: span 2; text-align: center; padding: 40px 10px; color: var(--text-secondary);">No premium matches found. Keep seeking.</div>`;
        return;
    }

    filtered.forEach(prod => {
        const card = document.createElement("div");
        card.className = "product-card";
        card.innerHTML = `
            <span class="satisfaction-guaranteed-badge">100% OFF</span>
            <div class="product-img-wrapper">
                <img src="${prod.image}" alt="${prod.title}" onerror="this.src='https://placehold.co/400?text=${encodeURIComponent(prod.title)}'">
            </div>
            <div class="product-info">
                <h4>${prod.title}</h4>
                <div class="rating-row">
                    <i class="fa-solid fa-star"></i>
                    <span>${prod.rating} (${prod.reviewsCount})</span>
                </div>
                <div class="price-row">
                    <span class="price-free">FREE</span>
                    <span class="price-original">$${prod.originalPrice.toLocaleString()}</span>
                </div>
            </div>
        `;
        card.addEventListener("click", () => showProductDetail(prod.id));
        container.appendChild(card);
    });

    // Category chips listener
    const chips = document.querySelectorAll(".category-chip");
    chips.forEach(chip => {
        chip.addEventListener("click", () => {
            chips.forEach(c => c.classList.remove("active"));
            chip.classList.add("active");
            state.activeCategory = chip.getAttribute("data-category");
            renderProducts();
        });
    });
}

/* ==========================================================================
   PRODUCT DETAIL SCREEN
   ========================================================================== */
function showProductDetail(productId) {
    state.selectedProductId = productId;
    const prod = PRODUCTS.find(p => p.id === productId);
    const container = document.getElementById("product-detail-container");
    
    if (!prod) return;

    adjustDopamine(5); // Browsing detailed items gives a small boost

    container.innerHTML = `
        <div class="detail-img-container">
            <img src="${prod.image}" alt="${prod.title}" onerror="this.src='https://placehold.co/600?text=${encodeURIComponent(prod.title)}'">
        </div>
        <div class="detail-meta">
            <h2>${prod.title}</h2>
            <div class="rating-block">
                <div class="rating-row">
                    <i class="fa-solid fa-star" style="font-size: 0.95rem;"></i>
                    <strong style="color: #ffb700; font-size: 0.95rem;">${prod.rating}</strong>
                    <span style="color: var(--text-secondary); font-size: 0.8rem;">(${prod.reviewsCount} satisfied ratings)</span>
                </div>
                <span class="badge-tag">Gratification Index: High</span>
            </div>
            
            <div class="detail-price-box">
                <div class="price-details">
                    <span class="crossed-price">$${prod.originalPrice.toLocaleString()}</span>
                    <span class="big-free">FREE</span>
                </div>
                <div class="savings-stamp">
                    SAVINGS<br><strong>$${prod.originalPrice.toLocaleString()}</strong>
                </div>
            </div>

            <!-- AR / Try On CTA Button -->
            <div class="detail-tabs-btn-group">
                <button class="action-card-btn neon-blue-btn" id="detail-ar-btn">
                    <i class="fa-solid fa-glasses"></i>
                    <span>${prod.isARFace ? 'Virtual Try-On' : 'View in Your Room'}</span>
                </button>
                <button class="action-card-btn neon-purple-btn" id="detail-rufus-ask-btn">
                    <i class="fa-solid fa-robot"></i>
                    <span>Ask Rufus AI</span>
                </button>
            </div>

            <p class="detail-desc">${prod.description}</p>
            
            <div class="purchase-actions-fixed">
                <button class="buy-btn-primary orange-gradient" id="add-to-cart-detail">
                    <i class="fa-solid fa-cart-arrow-down"></i> Add to Cart (Free)
                </button>
                <button class="buy-btn-primary outline-btn" id="express-buy-detail">
                    <i class="fa-solid fa-bolt"></i> Instant Satisfaction Buy
                </button>
            </div>
        </div>
    `;

    // Bind detail triggers
    document.getElementById("add-to-cart-detail").addEventListener("click", () => addToCart(prod));
    document.getElementById("express-buy-detail").addEventListener("click", () => {
        // Direct checkout for this item
        openCheckout([ { ...prod, quantity: 1 } ]);
    });

    document.getElementById("detail-ar-btn").addEventListener("click", () => {
        openArViewer(prod);
    });

    document.getElementById("detail-rufus-ask-btn").addEventListener("click", () => {
        openRufus();
        sendRufusBotMessage(`I see you're looking at the **${prod.title}**. This item has a 100% satisfaction coefficient. You deserve to order it. Anything I can clarify?`);
    });

    navigateTo("view-product-detail");
}

/* ==========================================================================
   CART OPERATIONS
   ========================================================================== */
function setupCartActions() {
    // Add to cart badge initialization
    updateCartCountBadge();
}

function addToCart(product) {
    const existing = state.cart.find(item => item.id === product.id);
    if (existing) {
        existing.quantity += 1;
    } else {
        state.cart.push({ ...product, quantity: 1 });
    }
    
    // Badge animation
    updateCartCountBadge();
    adjustDopamine(15); // Adding to cart increases dopamine
    
    // Toast notification simulation
    showToastNotification(`Added "${product.title}" to cart! Dopamine rising.`);
}

function updateCartCountBadge() {
    const badge = document.getElementById("cart-count");
    const totalQty = state.cart.reduce((sum, item) => sum + item.quantity, 0);
    badge.textContent = totalQty;
    if (totalQty > 0) {
        badge.classList.add("pop");
    } else {
        badge.classList.remove("pop");
    }
}

function renderCart() {
    const container = document.getElementById("cart-items-container");
    const summaryContainer = document.getElementById("cart-summary-container");
    container.innerHTML = "";

    if (state.cart.length === 0) {
        container.innerHTML = `
            <div class="empty-cart-visual">
                <i class="fa-solid fa-cart-shopping"></i>
                <p>Your cart is empty of desires.</p>
                <button class="buy-btn-primary orange-gradient" style="margin-top: 10px; width: auto; padding: 0 20px;" onclick="navigateTo('view-home')">Find Pleasures</button>
            </div>
        `;
        summaryContainer.style.display = "none";
        return;
    }

    summaryContainer.style.display = "flex";
    
    let subtotalSavings = 0;
    state.cart.forEach(item => {
        subtotalSavings += (item.originalPrice * item.quantity);
        
        const card = document.createElement("div");
        card.className = "cart-item";
        card.innerHTML = `
            <button class="cart-item-remove-btn" data-id="${item.id}">
                <i class="fa-solid fa-trash"></i>
            </button>
            <div class="cart-item-img">
                <img src="${item.image}" alt="${item.title}">
            </div>
            <div class="cart-item-info">
                <h4>${item.title}</h4>
                <div class="cart-item-footer">
                    <span class="price-free">FREE</span>
                    <div class="qty-counter">
                        <button class="qty-btn dec" data-id="${item.id}">-</button>
                        <span class="qty-val">${item.quantity}</span>
                        <button class="qty-btn inc" data-id="${item.id}">+</button>
                    </div>
                </div>
            </div>
        `;
        container.appendChild(card);
    });

    // Summary Card Details
    summaryContainer.innerHTML = `
        <div class="totals-row">
            <span>Subtotal</span>
            <span>$0.00</span>
        </div>
        <div class="totals-row">
            <span>Shipping</span>
            <span class="free-text">FREE</span>
        </div>
        <div class="totals-row total-highlight">
            <span>Total Cost</span>
            <span>$0.00</span>
        </div>
        <div class="savings-note">
            🌟 Dopamine Bonus: Save $${subtotalSavings.toLocaleString()}!
        </div>
        <button class="buy-btn-primary orange-gradient" id="checkout-cart-btn" style="margin-top: 6px;">
            <i class="fa-solid fa-lock"></i> Proceed to Satisfaction Checkout
        </button>
    `;

    // Hook listeners
    document.querySelectorAll(".qty-btn.inc").forEach(btn => {
        btn.addEventListener("click", () => updateCartQty(btn.getAttribute("data-id"), 1));
    });
    document.querySelectorAll(".qty-btn.dec").forEach(btn => {
        btn.addEventListener("click", () => updateCartQty(btn.getAttribute("data-id"), -1));
    });
    document.querySelectorAll(".cart-item-remove-btn").forEach(btn => {
        btn.addEventListener("click", () => removeCartItem(btn.getAttribute("data-id")));
    });
    document.getElementById("checkout-cart-btn").addEventListener("click", () => openCheckout(state.cart));
}

function updateCartQty(id, diff) {
    const item = state.cart.find(i => i.id === id);
    if (!item) return;
    
    item.quantity += diff;
    if (item.quantity <= 0) {
        removeCartItem(id);
    } else {
        updateCartCountBadge();
        renderCart();
    }
}

function removeCartItem(id) {
    state.cart = state.cart.filter(item => item.id !== id);
    updateCartCountBadge();
    renderCart();
}

/* ==========================================================================
   CHECKOUT MODAL & SWIPE-TO-BUY dopamine confirm
   ========================================================================== */
function openCheckout(checkoutItems) {
    const modal = document.getElementById("modal-checkout");
    const summaryList = document.getElementById("checkout-summary-list");
    const savingsEl = document.getElementById("checkout-savings");
    
    // Store current items in checkout context on the element
    modal.checkoutItems = checkoutItems;

    summaryList.innerHTML = "";
    let savings = 0;
    
    checkoutItems.forEach(item => {
        savings += (item.originalPrice * item.quantity);
        const row = document.createElement("div");
        row.className = "checkout-summary-item";
        row.innerHTML = `
            <span>${item.title} (x${item.quantity})</span>
            <span class="free-text">FREE</span>
        `;
        summaryList.appendChild(row);
    });

    savingsEl.textContent = `You save: $${savings.toLocaleString()}!`;
    modal.classList.add("active");
    
    // Reset swipe handle pos
    const handle = document.querySelector(".swipe-handle");
    handle.style.transform = "translateX(0px)";
}

function setupSwipeBuy() {
    const handle = document.querySelector(".swipe-handle");
    const btn = document.getElementById("swipe-buy-button");
    let isSwiping = false;
    let startX = 0;
    let currentX = 0;
    let maxDistance = 0;

    const onStart = (e) => {
        isSwiping = true;
        startX = e.type.includes("touch") ? e.touches[0].clientX : e.clientX;
        maxDistance = btn.offsetWidth - handle.offsetWidth - 6; // 6px padding
        handle.style.transition = "none";
    };

    const onMove = (e) => {
        if (!isSwiping) return;
        const x = e.type.includes("touch") ? e.touches[0].clientX : e.clientX;
        const diff = x - startX;
        currentX = Math.max(0, Math.min(maxDistance, diff));
        handle.style.transform = `translateX(${currentX}px)`;

        // Calculate percentage for background gradient shift
        const pct = currentX / maxDistance;
        btn.style.background = `linear-gradient(90deg, rgba(255,153,0,${pct}), #111827)`;
    };

    const onEnd = () => {
        if (!isSwiping) return;
        isSwiping = false;
        
        if (currentX >= maxDistance * 0.85) {
            // Swipe Success!
            handle.style.transition = "transform 0.2s ease";
            handle.style.transform = `translateX(${maxDistance}px)`;
            
            // Execute order after short slide finish
            setTimeout(() => {
                executePurchase();
            }, 200);
        } else {
            // Cancel slide back
            handle.style.transition = "transform 0.3s ease";
            handle.style.transform = "translateX(0px)";
            btn.style.background = `linear-gradient(90deg, #1f2937, #111827)`;
        }
        currentX = 0;
    };

    handle.addEventListener("mousedown", onStart);
    document.addEventListener("mousemove", onMove);
    document.addEventListener("mouseup", onEnd);

    handle.addEventListener("touchstart", onStart);
    document.addEventListener("touchmove", onMove);
    document.addEventListener("touchend", onEnd);

    document.getElementById("close-checkout").addEventListener("click", () => {
        document.getElementById("modal-checkout").classList.remove("active");
    });
}

function executePurchase() {
    const modal = document.getElementById("modal-checkout");
    const checkoutItems = modal.checkoutItems;
    if (!checkoutItems || checkoutItems.length === 0) return;

    // 1. Play sound
    playSatisfactionChime();

    // 2. Clear Checkout modal
    modal.classList.remove("active");

    // 3. Add to Orders history
    const orderId = `SAT-${Math.floor(100000 + Math.random() * 900000)}-DOP`;
    const newOrder = {
        id: orderId,
        items: [...checkoutItems],
        date: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
        tracking: {
            stage: 0,
            progress: 5,
            statusText: "Processing Order..."
        }
    };
    state.orders.unshift(newOrder);

    // If those items were in the main cart, empty the cart
    const checkoutIds = checkoutItems.map(item => item.id);
    state.cart = state.cart.filter(item => !checkoutIds.includes(item.id));
    updateCartCountBadge();

    // 4. Trigger Celebration screen
    triggerCelebrationScreen(newOrder);
}

/* ==========================================================================
   CONFETTI & CELEBRATION EFFECTS
   ========================================================================== */
function playSatisfactionChime() {
    try {
        const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        
        // Note 1
        let osc1 = audioCtx.createOscillator();
        let gain1 = audioCtx.createGain();
        osc1.connect(gain1);
        gain1.connect(audioCtx.destination);
        osc1.type = 'sine';
        osc1.frequency.setValueAtTime(523.25, audioCtx.currentTime); // C5
        gain1.gain.setValueAtTime(0.15, audioCtx.currentTime);
        gain1.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.6);
        osc1.start();
        osc1.stop(audioCtx.currentTime + 0.6);
        
        // Note 2
        setTimeout(() => {
            let osc2 = audioCtx.createOscillator();
            let gain2 = audioCtx.createGain();
            osc2.connect(gain2);
            gain2.connect(audioCtx.destination);
            osc2.type = 'sine';
            osc2.frequency.setValueAtTime(659.25, audioCtx.currentTime); // E5
            gain2.gain.setValueAtTime(0.15, audioCtx.currentTime);
            gain2.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.6);
            osc2.start();
            osc2.stop(audioCtx.currentTime + 0.6);
        }, 120);

        // Note 3
        setTimeout(() => {
            let osc3 = audioCtx.createOscillator();
            let gain3 = audioCtx.createGain();
            osc3.connect(gain3);
            gain3.connect(audioCtx.destination);
            osc3.type = 'sine';
            osc3.frequency.setValueAtTime(783.99, audioCtx.currentTime); // G5
            gain3.gain.setValueAtTime(0.2, audioCtx.currentTime);
            gain3.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 1.0);
            osc3.start();
            osc3.stop(audioCtx.currentTime + 1.0);
        }, 240);
    } catch(e) {
        console.warn("Audio Context failure", e);
    }
}

function triggerCelebrationScreen(order) {
    const screen = document.getElementById("celebration-screen");
    screen.classList.add("active");
    adjustDopamine(100); // Full dopamine release!

    // Start Confetti Canvas Physics
    startConfettiPhysics();

    const dismissBtn = document.getElementById("dismiss-celebration");
    const cleanupAndRedirect = () => {
        stopConfettiPhysics();
        screen.classList.remove("active");
        
        // Redirect to Orders tab
        navigateTo("view-orders");
        // Update active class on tab icons
        const tabs = document.querySelectorAll(".nav-tab");
        tabs.forEach(t => t.classList.remove("active"));
        const ordersTab = Array.from(tabs).find(t => t.getAttribute("data-target") === "view-orders");
        if (ordersTab) ordersTab.classList.add("active");

        // Kickoff rapid shipping simulation tracking pipeline
        startDeliverySimulation(order);
    };

    dismissBtn.onclick = cleanupAndRedirect;
    
    // Auto cleanup after 8 seconds if they don't click
    setTimeout(() => {
        if (screen.classList.contains("active")) {
            cleanupAndRedirect();
        }
    }, 8000);
}

// Custom Confetti physics particles
let confettiAnimationId = null;
function startConfettiPhysics() {
    const canvas = document.getElementById("confetti-canvas");
    const ctx = canvas.getContext("2d");
    
    const resizeCanvas = () => {
        canvas.width = canvas.parentElement.offsetWidth;
        canvas.height = canvas.parentElement.offsetHeight;
    };
    resizeCanvas();

    const colors = ["#ff9900", "#00e5ff", "#bd00ff", "#39ff14", "#ff007f", "#ffff00"];
    const particles = [];

    for (let i = 0; i < 150; i++) {
        particles.push({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height - canvas.height,
            size: Math.random() * 6 + 4,
            color: colors[Math.floor(Math.random() * colors.length)],
            speedX: Math.random() * 4 - 2,
            speedY: Math.random() * 5 + 3,
            rotation: Math.random() * 360,
            rotationSpeed: Math.random() * 5 - 2.5
        });
    }

    const animate = () => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        particles.forEach(p => {
            p.x += p.speedX;
            p.y += p.speedY;
            p.rotation += p.rotationSpeed;

            if (p.y > canvas.height) {
                p.y = -10;
                p.x = Math.random() * canvas.width;
            }

            ctx.save();
            ctx.translate(p.x, p.y);
            ctx.rotate((p.rotation * Math.PI) / 180);
            ctx.fillStyle = p.color;
            
            // Draw star or square
            if (Math.random() > 0.5) {
                ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
            } else {
                ctx.beginPath();
                ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2);
                ctx.fill();
            }
            ctx.restore();
        });

        confettiAnimationId = requestAnimationFrame(animate);
    };

    animate();
}

function stopConfettiPhysics() {
    if (confettiAnimationId) {
        cancelAnimationFrame(confettiAnimationId);
        confettiAnimationId = null;
    }
}

/* ==========================================================================
   RAPID SIMULATED DELIVERY TIMELINE PIPELINE
   ========================================================================== */
function startDeliverySimulation(order) {
    const tracking = order.tracking;
    const trackingSteps = [
        { stage: 0, progress: 10, text: "Dopamine transaction approved by Rufus." },
        { stage: 1, progress: 35, text: "Packed with intense satisfaction! Ready to ship." },
        { stage: 2, progress: 65, text: "Shipped via Hyperloop express portal." },
        { stage: 3, progress: 85, text: "Out for delivery! A package is approaching." },
        { stage: 4, progress: 100, text: "Delivered virtually right to your digital front door! 🎁" }
    ];

    let stepIndex = 0;
    
    // Simulate updating every 3.5 seconds
    const interval = setInterval(() => {
        stepIndex++;
        if (stepIndex < trackingSteps.length) {
            tracking.stage = trackingSteps[stepIndex].stage;
            tracking.progress = trackingSteps[stepIndex].progress;
            tracking.statusText = trackingSteps[stepIndex].text;
            
            // Trigger app-level toast notifications
            showToastNotification(`Order Update: ${tracking.statusText}`);
            
            // Increase dopamine for milestones
            adjustDopamine(12);

            // Re-render orders if active screen is orders page
            if (state.activeView === "view-orders") {
                renderOrders();
            }
        } else {
            clearInterval(interval);
            showToastNotification(`🎉 Item Delivered! Complete satisfaction attained.`);
            adjustDopamine(25);
        }
    }, 3800);

    order.tracking.intervalId = interval;
}

function renderOrders() {
    const container = document.getElementById("orders-container");
    container.innerHTML = "";

    if (state.orders.length === 0) {
        container.innerHTML = `
            <div class="empty-cart-visual">
                <i class="fa-solid fa-box-open"></i>
                <p>No simulated deliveries placed yet.</p>
                <button class="buy-btn-primary orange-gradient" style="margin-top: 10px; width: auto; padding: 0 20px;" onclick="navigateTo('view-home')">Trigger First Delivery</button>
            </div>
        `;
        return;
    }

    state.orders.forEach(order => {
        const tr = order.tracking;
        const totalItems = order.items.reduce((sum, i) => sum + i.quantity, 0);

        const card = document.createElement("div");
        card.className = "order-history-card";
        
        // Item thumbnails markup
        let thumbsHtml = "";
        order.items.forEach(item => {
            thumbsHtml += `
                <div class="order-preview-thumb">
                    <img src="${item.image}" alt="${item.title}">
                </div>
            `;
        });

        // Timeline node active/completed state markup
        const nodeState = (stepStage) => {
            if (tr.stage > stepStage) return "completed";
            if (tr.stage === stepStage) return "active";
            return "";
        };

        const timelineNodeIcon = (stepStage) => {
            if (tr.stage > stepStage) return '<i class="fa-solid fa-check"></i>';
            if (stepStage === 0) return '<i class="fa-solid fa-receipt"></i>';
            if (stepStage === 1) return '<i class="fa-solid fa-gift"></i>';
            if (stepStage === 2) return '<i class="fa-solid fa-truck-velocity"></i>';
            if (stepStage === 3) return '<i class="fa-solid fa-house-chimney"></i>';
            return '<i class="fa-solid fa-box"></i>';
        };

        card.innerHTML = `
            <div class="order-header-row">
                <div>Order: <span class="order-id">${order.id}</span></div>
                <div>Placed: ${order.date}</div>
            </div>
            
            <div class="order-items-preview">
                ${thumbsHtml}
            </div>
            
            <div class="tracking-container">
                <div class="tracking-status-text">
                    <i class="fa-solid fa-circle-notch fa-spin"></i> ${tr.statusText}
                </div>
                
                <div class="tracking-timeline">
                    <div class="tracking-line"></div>
                    <div class="tracking-line-progress" style="width: ${tr.progress}%"></div>
                    
                    <div class="timeline-step ${nodeState(0)}">
                        <div class="step-node">${timelineNodeIcon(0)}</div>
                        <span class="step-label">Ordered</span>
                    </div>
                    <div class="timeline-step ${nodeState(1)}">
                        <div class="step-node">${timelineNodeIcon(1)}</div>
                        <span class="step-label">Packed</span>
                    </div>
                    <div class="timeline-step ${nodeState(2)}">
                        <div class="step-node">${timelineNodeIcon(2)}</div>
                        <span class="step-label">Shipped</span>
                    </div>
                    <div class="timeline-step ${nodeState(3)}">
                        <div class="step-node">${timelineNodeIcon(3)}</div>
                        <span class="step-label">Delivering</span>
                    </div>
                </div>
            </div>
        `;
        container.appendChild(card);
    });
}

/* ==========================================================================
   RUFUS AI DRAWER CORE
   ========================================================================== */
function setupRufusChat() {
    const drawer = document.getElementById("rufus-assistant");
    const closeBtn = document.getElementById("rufus-close");
    const input = document.getElementById("rufus-user-input");
    const sendBtn = document.getElementById("rufus-send-btn");

    closeBtn.addEventListener("click", () => {
        drawer.classList.remove("open");
    });

    const sendMessage = () => {
        const text = input.value.trim();
        if (!text) return;
        
        // Append user bubble
        appendChatBubble(text, "user");
        input.value = "";
        
        adjustDopamine(8); // interacting with Rufus provides dopamine!

        // Rufus processing time delay simulation
        setTimeout(() => {
            const reply = generateRufusResponse(text);
            appendChatBubble(reply, "bot");
        }, 600);
    };

    sendBtn.addEventListener("click", sendMessage);
    input.addEventListener("keydown", (e) => {
        if (e.key === "Enter") sendMessage();
    });

    // Preset suggestion chips clicks
    document.querySelectorAll(".suggest-chip").forEach(chip => {
        chip.addEventListener("click", () => {
            const query = chip.textContent;
            appendChatBubble(query, "user");
            setTimeout(() => {
                const reply = generateRufusResponse(query);
                appendChatBubble(reply, "bot");
            }, 600);
        });
    });
}

function openRufus() {
    document.getElementById("rufus-assistant").classList.add("open");
    adjustDopamine(5);
}

function sendRufusBotMessage(text) {
    appendChatBubble(text, "bot");
}

function appendChatBubble(text, sender) {
    const chatContainer = document.getElementById("rufus-chat-messages");
    const bubble = document.createElement("div");
    bubble.className = `chat-bubble ${sender}`;
    bubble.innerHTML = text;
    chatContainer.appendChild(bubble);
    
    // Auto scroll bottom
    chatContainer.scrollTop = chatContainer.scrollHeight;
}

function generateRufusResponse(query) {
    const text = query.toLowerCase();
    
    if (text.includes("is it free") || text.includes("really free")) {
        return "Yes, indeed! The Satisfaction Shopper runs entirely on Dopamine tokens. Zero cash, zero invoice. Add as much as you want to your cart!";
    }
    if (text.includes("should i buy") || text.includes("recommend")) {
        return "Absolutely, without a shadow of doubt. In fact, why buy one when you can add three? The checkout experience will release an immediate burst of endorphins. Treat yourself! 🌟";
    }
    if (text.includes("guilt") || text.includes("feel bad")) {
        return "Guilt is a bug we have successfully patched in this simulator. Here, ordering things is pure joy and self-care. Hit that checkout button!";
    }
    if (text.includes("watch") || text.includes("chronograph")) {
        return "The Zenith Chronograph is a masterpiece. It features quantum dial styling. Perfect to show off your high status for $0.00!";
    }
    if (text.includes("chair") || text.includes("gaming")) {
        return "The Nova Chair is ergonomic gold. Rufus tested, Rufus approved. Plus, fiber-optic LEDs look amazing in any background.";
    }
    if (text.includes("glasses") || text.includes("smart")) {
        return "The Holographic Glasses display affirmations directly in your field of view. A true mood-booster!";
    }
    if (text.includes("hoverboard") || text.includes("anti-gravity")) {
        return "The hoverboard features real simulated levitation. Glide through your worries at speed!";
    }
    
    // Default witty answers
    const responses = [
        "That's a very smart query. To optimize your happiness, I recommend adding another item to your cart immediately.",
        "Your dopamine levels appear ready for a checkout surge. Let's make it happen!",
        "Fascinating point! By the way, the checkout button is pre-approved for unlimited purchases. Shall we order?",
        "My retail algorithms suggest you should purchase immediately. Remember, happiness is just a free order away."
    ];
    return responses[Math.floor(Math.random() * responses.length)];
}

/* ==========================================================================
   VISUAL SEARCH (OBJECT SCANNING MOCK)
   ========================================================================== */
function setupVisualSearch() {
    const modal = document.getElementById("modal-visual-search");
    const triggerBtn = document.getElementById("visual-search-btn");
    const closeBtn = document.getElementById("close-visual-search");
    const video = document.getElementById("visual-search-video");
    const fallback = document.getElementById("visual-search-fallback");
    const fileInput = document.getElementById("visual-file-upload");
    let stream = null;

    const startCamera = async () => {
        modal.classList.add("active");
        adjustDopamine(5);
        
        try {
            // Attempt to open webcam
            stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
            video.srcObject = stream;
            video.style.display = "block";
            fallback.style.display = "none";
            
            // Auto match after 3.5s of scanning
            setTimeout(() => {
                if (modal.classList.contains("active")) {
                    triggerCameraFlash();
                    matchVisualProduct();
                }
            }, 3500);
        } catch (err) {
            console.warn("Webcam access failed/denied for visual search", err);
            video.style.display = "none";
            fallback.style.display = "flex";
        }
    };

    const stopCamera = () => {
        if (stream) {
            stream.getTracks().forEach(track => track.stop());
            stream = null;
        }
        modal.classList.remove("active");
    };

    triggerBtn.addEventListener("click", startCamera);
    closeBtn.addEventListener("click", stopCamera);

    // Fallback file upload match
    fileInput.addEventListener("change", (e) => {
        if (e.target.files.length > 0) {
            showToastNotification("Analyzing uploaded file...");
            setTimeout(() => {
                triggerCameraFlash();
                matchVisualProduct();
            }, 2000);
        }
    });

    const matchVisualProduct = () => {
        stopCamera();
        
        // Choose a random product
        const matched = PRODUCTS[Math.floor(Math.random() * PRODUCTS.length)];
        
        // Show matching feedback
        showToastNotification(`🎯 Visual match: Found "${matched.title}"!`);
        
        // Open the matching product
        showProductDetail(matched.id);
    };
}

function triggerCameraFlash() {
    const flash = document.getElementById("flash-effect");
    flash.classList.add("trigger");
    setTimeout(() => {
        flash.classList.remove("trigger");
    }, 400);
}

/* ==========================================================================
   VOICE SEARCH ENGINE (WEB SPEECH API)
   ========================================================================== */
function setupVoiceSearch() {
    const modal = document.getElementById("modal-voice-search");
    const triggerBtn = document.getElementById("voice-search-btn");
    const closeBtn = document.getElementById("close-voice-search");
    const status = document.getElementById("voice-status");
    const transcriptText = document.getElementById("voice-transcript");

    let recognition = null;
    const SpeechAPI = window.SpeechRecognition || window.webkitSpeechRecognition;

    if (SpeechAPI) {
        recognition = new SpeechAPI();
        recognition.continuous = false;
        recognition.interimResults = false;
        recognition.lang = 'en-US';

        recognition.onstart = () => {
            status.textContent = "Listening for desires...";
            transcriptText.textContent = '"Say: Watch, Chair, Glasses, Hoverboard..."';
        };

        recognition.onresult = (e) => {
            const text = e.results[0][0].transcript;
            transcriptText.textContent = `"${text}"`;
            status.textContent = "Processing search...";
            
            setTimeout(() => {
                executeVoiceSearchQuery(text);
            }, 1000);
        };

        recognition.onerror = (e) => {
            console.error("Speech Recognition Error", e);
            status.textContent = "Didn't catch that.";
            setTimeout(() => {
                stopVoiceSearch();
            }, 1500);
        };

        recognition.onend = () => {
            // modal could still be open
        };
    }

    const startVoiceSearch = () => {
        modal.classList.add("active");
        adjustDopamine(5);
        if (recognition) {
            recognition.start();
        } else {
            // Mock Voice Search if browser doesn't support Web Speech API
            status.textContent = "Listening (Simulated Mode)...";
            setTimeout(() => {
                transcriptText.textContent = '"hoverboard"';
                status.textContent = "Processing search...";
                setTimeout(() => {
                    executeVoiceSearchQuery("hoverboard");
                }, 1000);
            }, 2500);
        }
    };

    const stopVoiceSearch = () => {
        if (recognition) {
            recognition.stop();
        }
        modal.classList.remove("active");
    };

    triggerBtn.addEventListener("click", startVoiceSearch);
    closeBtn.addEventListener("click", stopVoiceSearch);

    const executeVoiceSearchQuery = (query) => {
        stopVoiceSearch();
        const searchVal = query.toLowerCase();

        // Check product keyword match
        let foundId = null;
        if (searchVal.includes("watch") || searchVal.includes("chronograph") || searchVal.includes("time")) {
            foundId = "prod-1";
        } else if (searchVal.includes("chair") || searchVal.includes("gaming") || searchVal.includes("sit")) {
            foundId = "prod-2";
        } else if (searchVal.includes("glasses") || searchVal.includes("smart") || searchVal.includes("vision")) {
            foundId = "prod-3";
        } else if (searchVal.includes("hover") || searchVal.includes("board") || searchVal.includes("vortex")) {
            foundId = "prod-4";
        }

        if (foundId) {
            showToastNotification(`Voice search found: "${query}"`);
            showProductDetail(foundId);
        } else {
            // Fallback to regular search text query filter
            state.searchQuery = query;
            document.getElementById("search-input").value = query;
            renderProducts();
            navigateTo("view-home");
            showToastNotification(`Searching for: "${query}"`);
        }
    };
}

/* ==========================================================================
   AR VIEWER & TRY-ON ENGINE
   ========================================================================== */
function setupArViewer() {
    const modal = document.getElementById("modal-ar-viewer");
    const closeBtn = document.getElementById("close-ar-viewer");
    const video = document.getElementById("ar-video");
    const fallback = document.getElementById("ar-fallback");
    const overlay = document.getElementById("ar-overlay-element");
    const overlayImg = document.getElementById("ar-overlay-img");
    const snapBtn = document.getElementById("ar-snapshot");
    
    // Scale, rotate controls
    const scaleUp = document.getElementById("ar-scale-up");
    const scaleDown = document.getElementById("ar-scale-down");
    const rotateBtn = document.getElementById("ar-rotate");

    let stream = null;

    window.openArViewer = async (product) => {
        document.getElementById("ar-title").textContent = product.isARFace ? "Virtual Try-On" : "AR View in Room";
        overlayImg.src = product.overlayImage;
        modal.classList.add("active");
        
        // Reset transform values
        state.arOverlay.scale = 1;
        state.arOverlay.rotation = 0;
        state.arOverlay.x = 100;
        state.arOverlay.y = 150;
        applyArTransform();

        try {
            // Request camera
            stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: product.isARFace ? "user" : "environment" } });
            video.srcObject = stream;
            video.style.display = "block";
            fallback.style.display = "none";
        } catch (e) {
            console.warn("Camera failed for AR widget", e);
            video.style.display = "none";
            fallback.style.display = "flex";
            
            // Build fallback room background
            const roomFallback = document.getElementById("ar-fallback-room");
            roomFallback.style.background = product.isARFace 
                ? "linear-gradient(135deg, #1b263b, #0d1b2a)" // face try-on mock bg
                : "radial-gradient(circle, #2f3e46, #12161a)"; // room mock bg
            roomFallback.innerHTML = product.isARFace 
                ? '<div class="face-mock" style="width: 150px; height: 190px; border-radius: 50%; border: 3px dashed rgba(255,255,255,0.2); display: flex; justify-content: center; align-items: center; color: var(--text-secondary); font-size: 0.8rem;"><i class="fa-solid fa-face-smile" style="font-size: 2rem; margin-right: 8px;"></i> Face Space</div>'
                : '<div class="room-floor" style="position: absolute; bottom: 0; width: 100%; height: 35%; background: rgba(255,255,255,0.03); border-top: 1.5px solid rgba(255,255,255,0.1); display: flex; justify-content: center; align-items: center; color: var(--text-secondary); font-size: 0.8rem;"><i class="fa-solid fa-arrows-up-down-left-right" style="font-size: 1.5rem; margin-right: 8px;"></i> Place on Floor</div>';
        }
    };

    const stopAr = () => {
        if (stream) {
            stream.getTracks().forEach(track => track.stop());
            stream = null;
        }
        modal.classList.remove("active");
    };

    closeBtn.addEventListener("click", stopAr);

    // Apply scaling / rotation transformations
    const applyArTransform = () => {
        overlay.style.transform = `translate(${state.arOverlay.x}px, ${state.arOverlay.y}px) scale(${state.arOverlay.scale}) rotate(${state.arOverlay.rotation}deg)`;
    };

    scaleUp.addEventListener("click", () => {
        state.arOverlay.scale = Math.min(2.5, state.arOverlay.scale + 0.1);
        applyArTransform();
    });
    scaleDown.addEventListener("click", () => {
        state.arOverlay.scale = Math.max(0.4, state.arOverlay.scale - 0.1);
        applyArTransform();
    });
    rotateBtn.addEventListener("click", () => {
        state.arOverlay.rotation = (state.arOverlay.rotation + 15) % 360;
        applyArTransform();
    });

    // Dragging overlay implementation
    const dragStart = (e) => {
        state.arOverlay.dragging = true;
        const clientX = e.type.includes("touch") ? e.touches[0].clientX : e.clientX;
        const clientY = e.type.includes("touch") ? e.touches[0].clientY : e.clientY;
        state.arOverlay.dragStart.x = clientX - state.arOverlay.x;
        state.arOverlay.dragStart.y = clientY - state.arOverlay.y;
    };

    const dragMove = (e) => {
        if (!state.arOverlay.dragging) return;
        const clientX = e.type.includes("touch") ? e.touches[0].clientX : e.clientX;
        const clientY = e.type.includes("touch") ? e.touches[0].clientY : e.clientY;
        state.arOverlay.x = clientX - state.arOverlay.x; // relative bounds
        state.arOverlay.x = clientX - state.arOverlay.dragStart.x;
        state.arOverlay.y = clientY - state.arOverlay.dragStart.y;
        applyArTransform();
    };

    const dragEnd = () => {
        state.arOverlay.dragging = false;
    };

    overlay.addEventListener("mousedown", dragStart);
    document.addEventListener("mousemove", dragMove);
    document.addEventListener("mouseup", dragEnd);

    overlay.addEventListener("touchstart", dragStart);
    document.addEventListener("touchmove", dragMove);
    document.addEventListener("touchend", dragEnd);

    // Snapshot button
    snapBtn.addEventListener("click", () => {
        triggerCameraFlash();
        adjustDopamine(20);
        showToastNotification("✨ AR Snapshot captured to your satisfaction folder!");
    });
}

/* ==========================================================================
   APP SEARCH INPUT FILTER
   ========================================================================== */
function setupSearch() {
    const input = document.getElementById("search-input");
    input.addEventListener("input", (e) => {
        state.searchQuery = e.target.value;
        renderProducts();
        // If not on home, route to home to display results
        if (state.activeView !== "view-home") {
            navigateTo("view-home");
        }
    });
}

/* ==========================================================================
   UTILITY ACTIONS (TOAST NOTIFIER)
   ========================================================================== */
function showToastNotification(message) {
    // Create element
    const toast = document.createElement("div");
    toast.className = "toast-message";
    toast.style.cssText = `
        position: absolute;
        bottom: 85px;
        left: 20px;
        right: 20px;
        background: rgba(18, 22, 30, 0.95);
        border: 1px solid var(--amazon-orange);
        box-shadow: 0 5px 15px rgba(0, 0, 0, 0.5), 0 0 10px var(--border-glow);
        color: var(--text-primary);
        font-size: 0.78rem;
        font-weight: 600;
        padding: 10px 14px;
        border-radius: 12px;
        z-index: 100;
        display: flex;
        align-items: center;
        gap: 8px;
        animation: fade-slide 0.3s cubic-bezier(0.16, 1, 0.3, 1);
    `;
    
    toast.innerHTML = `<i class="fa-solid fa-fire" style="color: var(--amazon-orange);"></i> <span>${message}</span>`;
    
    // Append to app shell
    const shell = document.querySelector(".app-shell");
    
    // Remove previous toast if exists
    const oldToast = shell.querySelector(".toast-message");
    if (oldToast) oldToast.remove();
    
    shell.appendChild(toast);
    
    // Remove after 3s
    setTimeout(() => {
        toast.style.opacity = "0";
        toast.style.transition = "opacity 0.3s ease";
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}
