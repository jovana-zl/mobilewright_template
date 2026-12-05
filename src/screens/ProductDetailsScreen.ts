import type { Locator } from 'mobilewright';
import { BaseScreen } from './BaseScreen';

/** Product details page, opened by tapping a product in the catalog. */
export class ProductDetailsScreen extends BaseScreen {
  // ---------- Elements ----------

  protected get trait(): Locator {
    return this.addToCartButton;
  }

  get name(): Locator {
    return this.byTestId({ android: 'productTV', ios: 'ProductName' });
  }

  get price(): Locator {
    return this.byTestId({ android: 'priceTV', ios: 'ProductPrice' });
  }

  get quantity(): Locator {
    return this.byTestId({ android: 'noTV', ios: 'Amount' });
  }

  get increaseQuantityButton(): Locator {
    return this.byTestId({ android: 'plusIV', ios: 'AddPlus Icons' });
  }

  get decreaseQuantityButton(): Locator {
    return this.byTestId({ android: 'minusIV', ios: 'SubtractMinus Icons' });
  }

  get addToCartButton(): Locator {
    return this.byTestId({ android: 'cartBt', ios: 'Add To Cart' });
  }

  // ---------- Actions ----------

  async increaseQuantity(times = 1): Promise<void> {
    for (let i = 0; i < times; i++) await this.increaseQuantityButton.tap();
  }

  async addToCart(): Promise<void> {
    await this.scrollAndTap(this.addToCartButton);
  }
}
