import { test, expect } from '../src/fixtures';

// Empty cart at the start of each test.
test.use({ resetAppData: true });

const PRODUCT = 'Sauce Labs Backpack';

test.describe('Products', { tag: '@regression' }, () => {
  test.beforeEach(async ({ productsScreen }) => {
    await productsScreen.waitForLoaded(20_000);
  });

  test('catalog shows products', { tag: '@smoke' }, async ({ productsScreen }) => {
    await expect(productsScreen.title).toHaveText('Products');
    await expect(productsScreen.product(PRODUCT)).toBeVisible();
    expect(await productsScreen.productTitles.count()).toBeGreaterThan(1);
  });

  test('product details show name and price', { tag: '@smoke' }, async ({ productsScreen, productDetailsScreen }) => {
    await productsScreen.openProduct(PRODUCT);
    await productDetailsScreen.waitForLoaded();

    await expect(productDetailsScreen.name).toHaveText(PRODUCT);
    await expect(productDetailsScreen.price).toHaveText(/\$\s?\d+\.\d{2}/);
  });

  test('add to cart updates the cart badge', async ({ productsScreen, productDetailsScreen }) => {
    await productsScreen.openProduct(PRODUCT);
    await productDetailsScreen.waitForLoaded();

    await productDetailsScreen.increaseQuantity(); // quantity 2
    await expect(productDetailsScreen.quantity).toHaveText('2');
    await productDetailsScreen.addToCart();

    await expect(productsScreen.cartBadge).toHaveText('2');
  });
});
