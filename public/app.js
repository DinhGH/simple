const searchInput = document.querySelector('#searchInput');
const clearButton = document.querySelector('#clearButton');
const productList = document.querySelector('#productList');
const filterStatus = document.querySelector('#filterStatus');
const emptyState = document.querySelector('#emptyState');
const errorState = document.querySelector('#errorState');

let products = [];

// Logic filter có 2 branch:
// 1. Không có keyword -> trả về toàn bộ danh sách.
// 2. Có keyword -> lọc theo tên hoặc danh mục.
function filterProducts(items, keyword) {
  const normalizedKeyword = keyword.trim().toLowerCase();

  if (!normalizedKeyword) {
    return items;
  } else {
    return items.filter((item) => {
      const searchableText = `${item.name} ${item.category}`.toLowerCase();
      return searchableText.includes(normalizedKeyword);
    });
  }
}

function formatPrice(price) {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND'
  }).format(price);
}

function renderProducts(items) {
  productList.innerHTML = items.map((product) => `
    <article class="product-card">
      <div class="product-icon" aria-hidden="true">${product.icon}</div>
      <h2>${product.name}</h2>
      <p class="category">${product.category}</p>
      <p class="price">${formatPrice(product.price)}</p>
    </article>
  `).join('');

  emptyState.hidden = items.length !== 0;
  filterStatus.textContent = `Hiển thị ${items.length}/${products.length} sản phẩm`;
}

function updateList() {
  const filteredProducts = filterProducts(products, searchInput.value);
  renderProducts(filteredProducts);
}

async function loadProducts() {
  try {
    const response = await fetch('/api/products');
    if (!response.ok) throw new Error('API request failed');

    const result = await response.json();
    products = result.data;
    updateList();
  } catch (error) {
    console.error(error);
    filterStatus.textContent = 'Đã xảy ra lỗi';
    errorState.hidden = false;
  }
}

searchInput.addEventListener('input', updateList);
clearButton.addEventListener('click', () => {
  searchInput.value = '';
  updateList();
  searchInput.focus();
});

loadProducts();
