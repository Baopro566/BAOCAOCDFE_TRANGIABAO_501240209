const PRICES = {
    'Kem Mặn Ánh Dương': 65000,
    'Thí Nghiệm Dâu Tây Dầm': 69000,
    'Trà Sữa Tiramisu Cacao': 72000,
    'Giải Phẫu Bưởi Hồng': 59000,
    'Matcha Vô Trùng': 65000,
    'Trà Lài Sữa Cổ Điển': 49000,
    'SizeL': 10000,
    'Trân Châu Hoàng Gia': 5000,
    'Pudding Trứng': 7000
};

AOS.init({
    duration: 800,
    once: true
});

function getCart() {
    const cart = localStorage.getItem('bubbleLabCart');
    return cart ? JSON.parse(cart) : [];
}

function saveCart(cart) {
    localStorage.setItem('bubbleLabCart', JSON.stringify(cart));
}

function updateCartDisplay() {
    const cart = getCart();
    const cartCountElement = document.getElementById('cart-count');
    if (cartCountElement) {
        cartCountElement.textContent = cart.length;
    }

    const cartItemsContainer = document.getElementById('cart-items-display');
    const totalElement = document.getElementById('final-total-price');
    let finalTotal = 0;

    if (cartItemsContainer) {
        if (cart.length === 0) {
            cartItemsContainer.className = 'alert alert-warning text-center border-0 p-3';
            cartItemsContainer.innerHTML = 'Vui lòng chọn món từ Menu ở trên.';
            totalElement.textContent = '0 VNĐ';
            return;
        }

        let itemsHtml = '<ul class="list-group list-group-flush">';

        cart.forEach((item, index) => {
            finalTotal += item.totalPrice;

            itemsHtml += `
                <li class="list-group-item d-flex justify-content-between align-items-center px-0">
                    <div>
                        <span class="fw-bold">${item.name}</span>
                        <p class="m-0 text-muted small">${item.summary}</p>
                    </div>
                    <div>
                        <span class="fw-bold text-success me-2">${item.totalPrice.toLocaleString('vi-VN')} VNĐ</span>
                        <button type="button" class="btn btn-sm btn-outline-danger" onclick="removeFromCart(${index})">
                            <i class="fas fa-trash-alt"></i>
                        </button>
                    </div>
                </li>
            `;
        });

        itemsHtml += '</ul>';
        cartItemsContainer.className = 'p-0'; 
        cartItemsContainer.innerHTML = itemsHtml;
        totalElement.textContent = finalTotal.toLocaleString('vi-VN') + ' VNĐ';
    }
}

function removeFromCart(index) {
    let cart = getCart();
    cart.splice(index, 1);
    saveCart(cart);
    updateCartDisplay();
}

function prepareOrderModal(element) {
    const itemName = element.getAttribute('data-item-name');
    
    document.getElementById('itemNameDisplay').textContent = itemName;
    document.getElementById('selectedItemName').value = itemName;
    const form = document.getElementById('itemOptionsForm');
    form.reset();
    updateModalSummary(itemName);
    form.onchange = () => updateModalSummary(itemName);
}

function updateModalSummary(itemName) {
    const form = document.getElementById('itemOptionsForm');
    const size = form.size.value;
    const sugar = form.sugar.value;
    const ice = form.ice.value;
    
    const selectedToppings = Array.from(form.elements.topping)
        .filter(checkbox => checkbox.checked)
        .map(checkbox => checkbox.value);
    let price = PRICES[itemName] || 0;
    let summaryText = '';
    
    if (size.includes('L')) {
        price += PRICES['SizeL'];
        summaryText += 'Size L (+10k)';
    } else {
        summaryText += 'Size M (Giá chuẩn)';
    }
    
    let toppingNames = [];
    selectedToppings.forEach(toppingWithPrice => {
        // Đã sửa lỗi logic cắt chuỗi topping
        const name = toppingWithPrice.substring(0, toppingWithPrice.lastIndexOf('(') - 1).trim(); 
        toppingNames.push(name);
        
        if (PRICES[name]) {
             price += PRICES[name];
        }
    });
    
    let finalSummary = `${summaryText} / ${sugar.split('%')[0]}% Đường / ${ice.split('%')[0]}% Đá / Topping: ${toppingNames.length > 0 ? toppingNames.join(', ') : 'Không'}`;

    document.getElementById('itemSummary').innerHTML = `${itemName}: <span class="text-danger">${price.toLocaleString('vi-VN')} VNĐ</span> <br><small class="text-muted">${finalSummary}</small>`;
    
    return { summary: finalSummary, price: price };
}

function addToCartFromModal() {
    const form = document.getElementById('itemOptionsForm');
    const itemName = form.selectedItemName.value;
    
    const { summary, price } = updateModalSummary(itemName);
    const newItem = {
        name: itemName,
        summary: summary,
        totalPrice: price 
    };

    let cart = getCart();
    cart.push(newItem);
    saveCart(cart);
    updateCartDisplay();
    alert(`✅ Đã thêm: ${itemName} - ${price.toLocaleString('vi-VN')} VNĐ vào Giỏ hàng!`);
    
    const orderModalEl = document.getElementById('orderModal');
    const orderModal = bootstrap.Modal.getInstance(orderModalEl) || new bootstrap.Modal(orderModalEl);
    orderModal.hide();
}

function handleOrderSubmission(event) {
    event.preventDefault(); 

    const cart = getCart();
    if (cart.length === 0) {
        alert("Giỏ hàng của bạn đang trống! Vui lòng chọn món trước khi đặt.");
        return;
    }
    const nameInput = document.querySelector('#delivery-form input[placeholder="Nguyễn Văn A"]');
    const phoneInput = document.querySelector('#delivery-form input[placeholder="090 123 4567"]');
    
    const name = nameInput.value;
    const phone = phoneInput.value;
    
    if (!name || !phone) {
        alert("Vui lòng điền đầy đủ Họ và Tên cùng Số điện thoại!");
        return;
    }
    
    const totalElement = document.getElementById('final-total-price');
    const finalTotal = totalElement.textContent;
    
    alert(`🎉 Đơn hàng của bạn đã được đặt thành công, ${name}! Tổng tiền ${finalTotal}.\nChúng tôi sẽ gọi lại xác nhận trong ít phút.`);
    
    localStorage.removeItem('bubbleLabCart');
    updateCartDisplay();
    document.getElementById('delivery-form').reset();
}

document.addEventListener('DOMContentLoaded', updateCartDisplay);

// ⚡️ TỰ ĐỘNG ĐÓNG MENU KHI NHẤP VÀO LIÊN KẾT (FIX MOBILE NAV) 
document.querySelectorAll('#navbarNav .nav-link').forEach(link => {
    link.addEventListener('click', () => {
        // Lấy phần tử Collapse (menu)
        const navbarCollapse = document.getElementById('navbarNav');
        // Tạo instance Collapse của Bootstrap
        const bsCollapse = bootstrap.Collapse.getInstance(navbarCollapse);
        
        // Chỉ đóng nếu menu đang được hiển thị
        if (navbarCollapse.classList.contains('show')) {
            bsCollapse.hide();
        }
    });
});