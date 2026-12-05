import type { Locator } from 'mobilewright';
import { BaseScreen } from './BaseScreen';

/**
 * Products (catalog) screen: the app's start screen and the landing page
 * after a successful login. Also holds the side menu.
 */
export class ProductsScreen extends BaseScreen {
  // ---------- Elements ----------

  /** The catalog list: unique to this screen (productTV is reused on the details page). */
  protected get trait(): Locator {
    return this.productList;
  }

  get productList(): Locator {
    return this.byTestId({ android: 'productRV', ios: 'ProductsList' });
  }

  get title(): Locator {
    return this.byTestId({ android: 'productTV', ios: 'Products' });
  }

  get menuButton(): Locator {
    return this.byTestId({ android: 'menuIV', ios: 'More-tab-item' });
  }

  get cartButton(): Locator {
    return this.byTestId({ android: 'cartRL', ios: 'Cart-tab-item' });
  }

  /** Number badge on the cart icon; only shown when the cart is not empty. */
  get cartBadge(): Locator {
    return this.byTestId({ android: 'cartTV', ios: 'Cart-tab-item-badge' });
  }

  /** All product images in the list (the tappable part of a product card). */
  get productImages(): Locator {
    return this.byTestId({ android: 'productIV', ios: 'Product Image' });
  }

  /** All product titles in the list. */
  get productTitles(): Locator {
    return this.byTestId({ android: 'titleTV', ios: 'Product Name' });
  }

  product(name: string): Locator {
    return this.screen.getByText(name, { exact: true });
  }

  /** A side-menu entry by its visible text, e.g. "Log In", "About". */
  menuItem(text: string): Locator {
    return this.screen.getByText(text, { exact: true });
  }

  // ---------- Actions ----------

  async openMenu(): Promise<void> {
    await this.menuButton.tap();
  }

  async openLogin(): Promise<void> {
    await this.openMenu();
    await this.menuItem('Log In').tap();
  }
  

  /**
   * Open a product by its title. The title text itself is not tappable, so
   * this finds the title's position and taps the image at the same position.
   */
  async openProduct(name: string): Promise<void> {
    await this.product(name).scrollIntoViewIfNeeded();
    const titles = await this.productTitles.all();
    for (let i = 0; i < titles.length; i++) {
      if ((await titles[i].getText()) === name) {
        await this.productImages.nth(i).tap();
        return;
      }
    }
    throw new Error(`Product "${name}" not found in the catalog`);
  }
}
