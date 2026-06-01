# Requirements Document

## Introduction

The Café Billing System is a modern, responsive web-based Point of Sale (POS) application designed for café and fast-food operations. It enables staff to quickly select menu items, manage cart quantities, generate token numbers, calculate totals in real time, and print thermal-style receipts. The system prioritizes speed, minimal clicks, and reliability during busy service periods. It is built with Python (backend/serving) and JavaScript (frontend), uses local storage for persistence, and is designed for future expandability into admin panels, sales reporting, and kitchen display systems.

## Glossary

- **POS**: Point of Sale — the interface where transactions are processed
- **Cart**: The current order being assembled, containing selected menu items and quantities
- **Token**: A sequential daily order number assigned to each new order, resetting to 1 each new day
- **Receipt**: A printed or printable summary of a completed order
- **Menu_Item**: A single orderable product with a name, price, and category
- **Category**: A grouping of Menu_Items (e.g., Burgers, Fries, Drinks, Snacks)
- **Grand_Total**: The sum of all item totals in the Cart
- **Item_Total**: The product of a Menu_Item's unit price and its quantity in the Cart
- **Billing_Panel**: The sticky sidebar/panel displaying the current Cart and totals
- **Token_Counter**: The local-storage-backed mechanism that tracks and increments daily token numbers
- **Thermal_Receipt**: A compact print layout optimized for 58mm thermal printers
- **Staff**: The café employee operating the POS system
- **Admin_Panel**: A future management interface for editing menu items and viewing reports

## Requirements

### Requirement 1: Menu Display and Category Navigation

**User Story:** As a Staff member, I want to browse menu items organized by category tabs, so that I can quickly find and select items during busy service.

#### Acceptance Criteria

1. THE POS_System SHALL display all Menu_Items grouped under their respective Category tabs (Burgers, Fries, Drinks, Snacks).
2. WHEN a Staff member selects a Category tab, THE POS_System SHALL display only the Menu_Items belonging to that Category within 100ms.
3. THE POS_System SHALL display each Menu_Item as a touch-friendly card showing the item name and unit price, with a minimum touch target of 44x44 CSS pixels.
4. THE POS_System SHALL render the menu layout responsively across desktop (>=1024px), tablet (768px-1023px), and mobile (<768px) screen widths without horizontal scrolling.
5. WHEN the POS_System loads, THE POS_System SHALL display all Category tabs and default to showing the first Category tab's items.
6. THE POS_System SHALL visually highlight the currently active Category tab to distinguish it from inactive tabs.

### Requirement 2: Menu Item Search

**User Story:** As a Staff member, I want to search for menu items by name, so that I can find items quickly without browsing categories.

#### Acceptance Criteria

1. THE POS_System SHALL display a search bar above the menu grid at all times.
2. WHEN a Staff member types at least 1 character in the search bar, THE POS_System SHALL filter and display only Menu_Items whose names contain the entered text, case-insensitively, within 100ms of each keystroke.
3. WHEN the search bar is cleared, THE POS_System SHALL restore the full menu view for the currently active Category tab, or the full unfiltered menu if no Category tab is active.
4. IF no Menu_Items match the search query, THEN THE POS_System SHALL display a "No items found" message in the menu area.

### Requirement 3: Adding Items to Cart

**User Story:** As a Staff member, I want to add menu items to the cart with a single tap, so that I can build orders quickly.

#### Acceptance Criteria

1. WHEN a Staff member taps or clicks a Menu_Item card, THE POS_System SHALL add that item to the Cart with a quantity of 1 if it is not already present.
2. WHEN a Staff member taps a Menu_Item card that is already in the Cart, THE POS_System SHALL increment that item's quantity by 1.
3. WHEN an item is added to or updated in the Cart, THE POS_System SHALL update the Billing_Panel within 50ms without page reload.
4. WHEN an item is added to the Cart, THE POS_System SHALL display a visual confirmation on the Menu_Item card (e.g., a highlight or badge) completing within 300ms.

### Requirement 4: Cart Quantity Management

**User Story:** As a Staff member, I want to increase or decrease item quantities using + and - buttons, so that I can adjust the order accurately.

#### Acceptance Criteria

1. THE Billing_Panel SHALL display a "+" button and a "-" button for each Cart item.
2. WHEN a Staff member taps the "+" button for a Cart item whose quantity is less than 99, THE POS_System SHALL increment that item's quantity by 1 and recalculate its Item_Total within 50ms.
3. WHEN a Staff member taps the "-" button for a Cart item whose quantity is greater than 1, THE POS_System SHALL decrement that item's quantity by 1 and recalculate its Item_Total within 50ms.
4. WHEN a Staff member taps the "-" button for a Cart item whose quantity equals 1, THE POS_System SHALL remove that item from the Cart.
5. WHEN any Cart item quantity changes, THE POS_System SHALL recalculate and display the updated Grand_Total within 50ms.
6. IF a Cart item's quantity reaches 99, THEN THE POS_System SHALL disable the "+" button for that item and display an indication that the maximum quantity has been reached.

### Requirement 5: Cart Item Removal

**User Story:** As a Staff member, I want to remove individual items from the cart, so that I can correct mistakes without clearing the entire order.

#### Acceptance Criteria

1. THE Billing_Panel SHALL display a remove/delete button for each Cart item.
2. WHEN a Staff member taps the remove button for a Cart item, THE POS_System SHALL remove that item from the Cart and recalculate the Grand_Total within 50ms.
3. IF removing a Cart item fails, THEN THE POS_System SHALL leave that item in the Cart unchanged and display an error message.
4. WHEN the last item is removed from the Cart, THE POS_System SHALL display a Grand_Total of 0.00.

### Requirement 6: Clear Cart

**User Story:** As a Staff member, I want to clear the entire cart at once, so that I can start a new order quickly after a mistake or cancellation.

#### Acceptance Criteria

1. WHILE the Cart contains at least one item, THE Billing_Panel SHALL display an enabled "Clear Cart" button.
2. WHILE the Cart contains no items, THE Billing_Panel SHALL display the "Clear Cart" button in a disabled state.
3. WHEN a Staff member taps the enabled "Clear Cart" button, THE POS_System SHALL display a confirmation popup asking the Staff member to confirm or cancel the action.
4. WHEN the Staff member confirms the clear action, THE POS_System SHALL remove all items from the Cart, clear any applied discounts, and reset all Cart totals — including subtotal, taxes, and Grand_Total — to zero.
5. WHEN the Staff member confirms the clear action, THE POS_System SHALL display a success indication confirming the Cart has been cleared.
6. WHEN the Staff member cancels the clear action, THE POS_System SHALL dismiss the confirmation popup and leave the Cart unchanged.

### Requirement 7: Real-Time Billing Calculation

**User Story:** As a Staff member, I want to see item totals and the grand total update instantly as I modify the cart, so that I always know the current order value.

#### Acceptance Criteria

1. THE Billing_Panel SHALL display each Cart item's name, quantity, unit rate, and Item_Total formatted to 2 decimal places.
2. WHEN any Cart item's quantity changes, or when an item is added or removed, THE POS_System SHALL recalculate and display the updated Item_Total for that item within 50ms, rounded half-up to 2 decimal places.
3. THE Billing_Panel SHALL display the Grand_Total as the sum of all Item_Totals at all times, formatted to 2 decimal places.
4. WHEN the Cart is empty, THE Billing_Panel SHALL display a Grand_Total of 0.00.
5. WHEN a Cart item is removed, THE POS_System SHALL recalculate and display the updated Grand_Total within 50ms.
6. THE POS_System SHALL only accept item quantities as positive integers (>= 1).

### Requirement 8: Token Number System

**User Story:** As a Staff member, I want each order to receive an automatic sequential token number that resets daily, so that I can track and call orders efficiently.

#### Acceptance Criteria

1. THE Token_Counter SHALL assign Token #1 to the first order confirmed on any given calendar day.
2. WHEN a new order is confirmed, THE Token_Counter SHALL increment the token number by 1 from the previous order's token number and persist the new value to local storage immediately.
3. WHEN the POS_System is loaded and the date stored in local storage differs from the current calendar date, THE Token_Counter SHALL reset the token sequence to 1 and update the stored date.
4. THE Token_Counter SHALL persist both the current token number and the last-used date (in ISO 8601 format) in local storage so that token state survives page refreshes.
5. THE Billing_Panel SHALL display the next Token number that will be assigned to the current order at all times, visibly before the Staff member initiates printing.

### Requirement 9: Print Bill / Receipt Generation

**User Story:** As a Staff member, I want to print a compact receipt with all order details, so that I can hand it to the customer and keep a record.

#### Acceptance Criteria

1. WHEN a Staff member initiates printing, THE POS_System SHALL generate a Thermal_Receipt containing: cafe name, date and time of the order, Token number, a line for each Cart item showing item name, quantity, unit rate, and Item_Total, the Grand_Total, and a fixed closing message of no more than 60 characters.
2. THE Thermal_Receipt SHALL wrap all content to a maximum of 32 characters per line, with any text exceeding 32 characters wrapping to the next line.
3. THE Thermal_Receipt SHALL render all receipt content without truncation or overflow on standard A4/Letter printers and when saved as PDF, fitting within the printable area.
4. WHEN printing, THE POS_System SHALL suppress browser-generated headers, footers, and margins using print-specific CSS (@media print).
5. WHEN a Staff member taps the "Print Bill" button, THE POS_System SHALL display the Token number assigned to the current Cart on screen before triggering the browser print dialog.
6. IF the Cart is empty when the Staff member taps "Print Bill", THEN THE POS_System SHALL display an error message indicating that the cart is empty and SHALL NOT open the print dialog.

### Requirement 10: Order Confirmation Popup

**User Story:** As a Staff member, I want a confirmation step before finalizing an order, so that I can catch mistakes before printing.

#### Acceptance Criteria

1. WHEN a Staff member taps "Print Bill" with a non-empty Cart, THE POS_System SHALL display an order confirmation popup showing: all item names, quantities, per-item prices, Item_Totals, Grand_Total, and the Token number assigned to the current order.
2. WHEN the Staff member confirms the order in the popup, THE POS_System SHALL trigger the browser print dialog with the Thermal_Receipt and then clear the Cart.
3. WHEN the Staff member cancels the popup, THE POS_System SHALL close the popup and leave the Cart unchanged.
4. IF the Cart is empty when the Staff member taps "Print Bill", THEN THE POS_System SHALL NOT open the confirmation popup and SHALL display an error message.

### Requirement 11: Mock Menu Data

**User Story:** As a Staff member, I want a pre-loaded menu with realistic items and prices, so that the system is ready to use immediately without manual data entry.

#### Acceptance Criteria

1. WHEN the POS_System loads for the first time, THE POS_System SHALL pre-load exactly 20 Menu_Items across 4 categories:
   - **Burgers** (5 items): Classic Burger, Cheese Burger, Chicken Burger, Double Patty Burger, Veg Burger
   - **Fries** (4 items): French Fries, Peri Peri Fries, Cheese Fries, Loaded Fries
   - **Drinks** (5 items): Coke, Pepsi, Sprite, Lime Soda, Cold Coffee
   - **Snacks** (6 items): Nuggets, Chicken Popcorn, Sandwich, Garlic Bread, Wrap, Onion Rings
2. THE POS_System SHALL assign each Menu_Item a price in the range of $1.00-$15.00 that reflects realistic cafe pricing.
3. THE POS_System SHALL store all Menu_Item data in a dedicated JSON structure or data module that can be read, updated, and extended by a future Admin_Panel without modifying UI rendering code.
4. WHEN the POS_System loads and Menu_Item data already exists in local storage or the data module, THE POS_System SHALL not overwrite existing data, preserving any edits made through a future Admin_Panel.

### Requirement 12: Responsive and Touch-Friendly UI

**User Story:** As a Staff member, I want a POS interface that works on desktop, tablet, and mobile with large touch targets, so that I can operate it quickly on any device.

#### Acceptance Criteria

1. THE POS_System SHALL render a two-panel layout on desktop screens (>=1024px): a scrollable menu panel on the left and a sticky Billing_Panel on the right that remains fully visible during vertical scrolling of the menu panel.
2. THE POS_System SHALL render a stacked or tabbed layout on tablet screens (768px-1023px) where both the menu panel and Billing_Panel are accessible without horizontal scrolling.
3. THE POS_System SHALL render a single-column layout on mobile screens (<768px) where the Billing_Panel is accessible without horizontal scrolling, using a tab or slide-up mechanism if needed.
4. THE POS_System SHALL size all interactive elements (menu item cards, +/-, remove, print, category tabs) to a minimum touch target of 44x44 CSS pixels.
5. WHEN no theme preference is stored in local storage, THE POS_System SHALL apply the dark theme by default.
6. THE POS_System SHALL support both a dark theme and a light theme, togglable by the Staff member via a visible control.
7. WHEN a Staff member switches themes, THE POS_System SHALL persist the theme preference in local storage and apply it on all subsequent page loads.

### Requirement 13: Keyboard Shortcuts

**User Story:** As a Staff member, I want keyboard shortcuts for common actions, so that I can operate the POS faster on desktop setups.

#### Acceptance Criteria

1. THE POS_System SHALL support the "/" key to focus the search bar when no modal or popup is open.
2. THE POS_System SHALL support the "F9" key to trigger the Print Bill flow when no modal or popup is open.
3. THE POS_System SHALL support the "Escape" key to open the Clear Cart confirmation popup when no other modal or popup is open; cancelling the popup SHALL leave the Cart unchanged.
4. IF a modal or popup is currently open, THEN THE POS_System SHALL NOT trigger any keyboard shortcut actions (except "Escape" to close the open modal).
5. WHEN a keyboard shortcut is triggered and no modal is active, THE POS_System SHALL execute the corresponding action within 100ms.

### Requirement 14: Animations and Visual Feedback

**User Story:** As a Staff member, I want smooth visual feedback when I interact with the POS, so that I can confirm my actions without slowing down.

#### Acceptance Criteria

1. WHEN a Menu_Item is added to the Cart, THE POS_System SHALL display a button highlight animation on the Menu_Item card and increment a cart badge counter, both completing within 300ms.
2. WHEN a Cart item quantity changes, THE POS_System SHALL animate the Item_Total and Grand_Total value updates completing within 200ms.
3. WHEN a modal or dropdown overlay opens or closes, THE POS_System SHALL animate the transition completing within 250ms.
4. IF the user's operating system or browser has the reduced-motion preference enabled, THEN THE POS_System SHALL disable or minimize all animations while preserving all functional feedback (e.g., value updates and state changes remain visible without motion).

### Requirement 15: Local Storage Persistence

**User Story:** As a Staff member, I want the current cart and token state to survive accidental page refreshes, so that I do not lose order data during busy periods.

#### Acceptance Criteria

1. WHEN the Cart changes (item added, removed, or quantity updated), THE POS_System SHALL save the current Cart contents to local storage within 100ms.
2. WHEN the POS_System loads, THE POS_System SHALL restore the Cart from local storage if valid Cart data exists, regardless of when the page was last loaded.
3. WHEN the Token_Counter is incremented, THE POS_System SHALL save the updated token number and current date to local storage within 100ms.
4. IF the date saved in local storage differs from the current calendar date, THEN THE POS_System SHALL reset the Token_Counter to 1, clear the saved token number, and update the saved date.
5. IF local storage data for the Cart or Token_Counter is corrupt or unreadable, THEN THE POS_System SHALL discard the corrupt data, initialize a clean Cart and Token_Counter, and display a non-blocking warning to the Staff member.
6. IF the date saved in local storage differs from the current calendar date, THEN THE POS_System SHALL also clear the saved Cart contents and initialize a new empty Cart.

### Requirement 16: Future Expandability Structure

**User Story:** As a developer, I want the codebase structured to support future features, so that admin panel, reporting, and integrations can be added without major refactoring.

#### Acceptance Criteria

1. THE POS_System SHALL organize Menu_Item data in a dedicated data module or JSON file that can be imported and used independently without importing any UI rendering code.
2. THE POS_System SHALL expose Cart operations (add, remove, update quantity, clear) as individually callable and exportable functions or methods that can be invoked by future Admin_Panel or reporting modules without modifying UI code.
3. THE POS_System SHALL include placeholder module files for Admin_Panel, Sales_Report, and Menu_Management, each containing a comment of the form "// TODO: Future feature - <feature name>" as their only content.
4. THE POS_System SHALL implement receipt generation as a standalone function that accepts an order data object (containing items, quantities, prices, token number, and timestamp) and returns a formatted receipt string, with no dependency on UI state or DOM elements.
