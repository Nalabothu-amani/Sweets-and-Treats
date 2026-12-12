# Sweet Treats 🍭 (v5)
<!-- Testing Git -->
Sweet shop web app built with **React JS (Vite), Bootstrap 5, HTML, CSS and JavaScript**.

## Run the project
```bash
npm install
npm run dev
```
Then open the link shown in the terminal (usually http://localhost:5173).
To make a production build: `npm run build`.
An internet connection is needed for the product photos and fonts.

## Logins
| Role     | How to get in |
|----------|---------------|
| Customer | Click **Login → Create an account** (any email + password of 6+ characters) |
| Admin    | Use the normal **Login** page with `admin@sweettreats.com` / `admin123` → you land on the Dashboard. Customers never see an Admin link anywhere. |

## What is new in v5
### Admin
- **Add items**: Menu & Offers tab → form with name, category (or a new category), emoji, tag, description, offer %,
  prices for ½ kg / 1 kg / 2 kg and a picture (upload from your computer or paste a link). The item appears first on the menu.
- **Remove items**: 🗑 Remove button on every item (asks "Yes, remove / No" first).
- **Cancel orders**: ✕ Cancel order on every order that is not delivered yet. The admin picks a reason, and the customer
  sees "Cancelled" with the reason and a refund note (if they had paid online). Cancelled orders are left out of the revenue.
- Orders show the full address, payment method and payment status, and can be filtered (All / In progress / Delivered / Cancelled).

### Customer
- **Checkout page** (Cart → Checkout, or the ⚡ Buy Now button): step bar, then
  - **Detailed address**: name, mobile, house/flat, street/area, landmark, city, state, 6-digit pincode, Home/Work/Other
    (checked before you can continue; the last address is filled in automatically next time)
  - **Payment methods**: UPI (Google Pay, PhonePe, Paytm, BHIM), Credit/Debit card (live card that flips for the CVV),
    Net Banking (12 banks), Wallets, Cash on Delivery
  - processing screen and an animated "Order placed" success screen
- **Dark mode**: sun/moon switch in the navbar. Remembers your choice and follows your device setting the first time.
- **Custom cursor**: sweet icons - 🍭 lollipop normally, 🍩 donut over anything clickable, 🍪 cookie while pressed
  (computers with a mouse only; phones keep the normal touch behaviour).
- **Smaller Add to Cart and Buy Now buttons** on cards, in the product pop-up and in the slider.

## Payments are a demo
No real money is taken and nothing is sent to any bank. The checkout checks the details (card number check, expiry, CVV,
UPI ID format) and then pretends to process them. For a test use card **4111 1111 1111 1111**, any future expiry, any CVV.
Only the method and the last 4 card digits are saved with an order: the full card number and CVV are never stored.
To take real payments, connect a payment gateway (for example Razorpay) with a backend.

## Earlier features
- Most-ordered slider (5 seconds), 29 items with real photos, ½ / 1 / 2 kg packs, jumping sweets background,
  item details pop-up, search / sort / offers only, wishlist, customer login, cart, order tracking

## Folder structure
```
sweet-treats/
├── index.html
├── package.json
├── vite.config.js
└── src/
    ├── main.jsx            app start (router + providers)
    ├── App.jsx             routes, background, cursor, product pop-up
    ├── components/         BestSellerSlider, ProductCard, ProductModal, PaymentForm, AddItemForm,
    │                       CustomCursor, ThemeToggle, Navbar, OrderTracker, ...
    ├── pages/              Home, Login, Register, AdminLogin, Cart, Checkout, Wishlist, Orders, AdminDashboard
    ├── context/            AuthContext, StoreContext (cart, wishlist, orders, menu), ThemeContext
    ├── data/               products.js, orderStatus.js, states.js
    ├── hooks/              useInView.js
    ├── utils/              price, storage, format, validate (address/card checks), payment, image, burst
    └── styles/             style.css, extras.css, interactive.css, slider.css, checkout.css, polish.css, dark.css
```

## Customise
- Items, prices, offers, photos: `src/data/products.js` (or use the admin Menu tab)
- Payment options, banks, wallets: `src/utils/payment.js`
- Dark colours: `src/styles/dark.css`
- Demo admin email/password: `src/context/AuthContext.jsx`

## Important notes
- This is a **front-end demo**: users, carts, wishlists, orders and the menu are saved in the browser's localStorage and
  passwords are not encrypted. A real shop needs a backend (Node/Express + database) and hashed passwords.
- Items the admin adds or removes are saved in that browser. "Reset menu to default" (admin Menu tab) restores the original 29 items.
- Photos of items added by upload are shrunk and saved in the browser, so keep them to a few dozen.
- Photo credits: product photos come from Wikimedia Commons (link in each item's pop-up).
- To see admin changes on a customer's order page, use two browser tabs (they stay in sync).

## Prompt used
> Using the same Sweet Treats project (React JS, Bootstrap, HTML, CSS, JavaScript): let the admin add and remove items;
> make Buy Now and Add to Cart buttons smaller; add a cursor with a small shadow when pointing; make it more professional
> with a detailed address (pincode, city) and different payment methods; add dark mode; and let the admin cancel a customer's order.
