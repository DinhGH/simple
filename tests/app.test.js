/** @jest-environment jsdom */
import { jest } from '@jest/globals';

const MOCK_PRODUCTS = [
  { id: 1, name: 'Tai nghe Bluetooth', category: 'Âm thanh', price: 790000, icon: '🎧' },
  { id: 2, name: 'Chuột không dây', category: 'Phụ kiện', price: 350000, icon: '🖱️' },
  { id: 3, name: 'Bàn phím cơ', category: 'Phụ kiện', price: 1290000, icon: '⌨️' },
];

const setupDom = () => {
  document.body.innerHTML = `
    <input id="searchInput" type="search" />
    <button id="clearButton" type="button">Xóa bộ lọc</button>
    <p id="filterStatus">Đang tải dữ liệu...</p>
    <div id="productList"></div>
    <p id="emptyState" hidden></p>
    <p id="errorState" hidden></p>
  `;
};

const flushPromises = async () => {
  await Promise.resolve();
  await Promise.resolve();
  await new Promise((resolve) => setTimeout(resolve, 0));
};

const loadAppModule = async () => {
  await import('../public/app.js');
  await flushPromises();
};

describe('public/app.js', () => {
  beforeEach(() => {
    jest.resetModules();
    setupDom();
  });

  afterEach(() => {
    jest.restoreAllMocks();
    delete global.fetch;
  });

  test('loads products from API, renders cards with formatted price, and updates status', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ data: MOCK_PRODUCTS }),
    });

    await loadAppModule();

    expect(global.fetch).toHaveBeenCalledWith('/api/products');

    const cards = document.querySelectorAll('#productList .product-card');
    expect(cards).toHaveLength(3);
    expect(cards[0].querySelector('h2').textContent).toBe('Tai nghe Bluetooth');
    expect(cards[0].querySelector('.category').textContent).toBe('Âm thanh');
    expect(cards[0].querySelector('.product-icon').textContent).toBe('🎧');

    const expectedPrice = new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
    }).format(790000);
    expect(cards[0].querySelector('.price').textContent).toBe(expectedPrice);

    expect(document.querySelector('#emptyState').hidden).toBe(true);
    expect(document.querySelector('#errorState').hidden).toBe(true);
    expect(document.querySelector('#filterStatus').textContent).toBe('Hiển thị 3/3 sản phẩm');
  });

  test('filters products by name or category on input and returns all when keyword is blank', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ data: MOCK_PRODUCTS }),
    });

    await loadAppModule();

    const searchInput = document.querySelector('#searchInput');

    searchInput.value = '  tai nghe  ';
    searchInput.dispatchEvent(new Event('input'));

    let cards = document.querySelectorAll('#productList .product-card');
    expect(cards).toHaveLength(1);
    expect(cards[0].querySelector('h2').textContent).toBe('Tai nghe Bluetooth');
    expect(document.querySelector('#filterStatus').textContent).toBe('Hiển thị 1/3 sản phẩm');

    searchInput.value = 'PHỤ KIỆN';
    searchInput.dispatchEvent(new Event('input'));

    cards = document.querySelectorAll('#productList .product-card');
    expect(cards).toHaveLength(2);
    expect(document.querySelector('#filterStatus').textContent).toBe('Hiển thị 2/3 sản phẩm');

    searchInput.value = '   ';
    searchInput.dispatchEvent(new Event('input'));

    cards = document.querySelectorAll('#productList .product-card');
    expect(cards).toHaveLength(3);
    expect(document.querySelector('#filterStatus').textContent).toBe('Hiển thị 3/3 sản phẩm');
  });

  test('shows empty state when no products match the search keyword', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ data: MOCK_PRODUCTS }),
    });

    await loadAppModule();

    const searchInput = document.querySelector('#searchInput');
    searchInput.value = 'khong-ton-tai';
    searchInput.dispatchEvent(new Event('input'));

    expect(document.querySelectorAll('#productList .product-card')).toHaveLength(0);
    expect(document.querySelector('#emptyState').hidden).toBe(false);
    expect(document.querySelector('#filterStatus').textContent).toBe('Hiển thị 0/3 sản phẩm');
  });

  test('clears search input, restores full list, and focuses input when clear button is clicked', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ data: MOCK_PRODUCTS }),
    });

    await loadAppModule();

    const searchInput = document.querySelector('#searchInput');
    const clearButton = document.querySelector('#clearButton');
    const focusSpy = jest.spyOn(searchInput, 'focus');

    searchInput.value = 'chuột';
    searchInput.dispatchEvent(new Event('input'));
    expect(document.querySelectorAll('#productList .product-card')).toHaveLength(1);

    clearButton.click();

    expect(searchInput.value).toBe('');
    expect(document.querySelectorAll('#productList .product-card')).toHaveLength(3);
    expect(document.querySelector('#emptyState').hidden).toBe(true);
    expect(document.querySelector('#filterStatus').textContent).toBe('Hiển thị 3/3 sản phẩm');
    expect(focusSpy).toHaveBeenCalledTimes(1);
  });

  test('shows error state when API responds with non-ok status', async () => {
    const errorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    global.fetch = jest.fn().mockResolvedValue({
      ok: false,
      status: 500,
    });

    await loadAppModule();

    expect(errorSpy).toHaveBeenCalledWith(expect.any(Error));
    expect(document.querySelector('#filterStatus').textContent).toBe('Đã xảy ra lỗi');
    expect(document.querySelector('#errorState').hidden).toBe(false);
  });

  test('shows error state when fetch rejects with a network error', async () => {
    const networkError = new Error('Network failure');
    const errorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    global.fetch = jest.fn().mockRejectedValue(networkError);

    await loadAppModule();

    expect(errorSpy).toHaveBeenCalledWith(networkError);
    expect(document.querySelector('#filterStatus').textContent).toBe('Đã xảy ra lỗi');
    expect(document.querySelector('#errorState').hidden).toBe(false);
  });
});
