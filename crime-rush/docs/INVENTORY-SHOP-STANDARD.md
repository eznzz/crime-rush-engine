# Inventory & Fuel Shop Standard — approved brief

**ENGINE 2.0.0 — DISABLED (20.12.2026).** Economy, monetary transactions, shop and player/vehicle inventory are disabled; refueling and repair are free. Existing code, assets and dependent tests are retained. The specifications below are historical/inactive for this release; reactivation requires owner approval. Runtime acceptance is pending.

**Status:** owner-approved product/design specification. Runtime implementation, balance tuning, automated checks, and visual acceptance are open. This document does not claim that current screens already meet the specification.

Related approved baseline: [Dialogue System Standard](DIALOGUE-STANDARD.md). Inventory and shop share its HUD language (recessed panels, frame, palette), while preserving their own approved item sizes and usable controls.

## 1. Purpose and visual language

Design two related screens for the pixel-art road-trip/survival game:

- Player and vehicle inventory.
- Fuel station shop.

Use pixel-perfect artwork and layout. Prefer 8px multiples for layout rhythm and 8/16px source-art grids. Use the shared dark HUD palette, accent framing and restrained active glow.

### Recessed panel and item-slot frame

- Containers use a dark inset, inner shadow and a 1–2px light outer edge.
- Each item slot uses a square instrument/speedometer-like frame with perimeter tick marks.
- Slot glass is a translucent overlay (20–40% alpha), with a diagonal highlight and light inner shadow.
- Support normal, selected and disabled slot frames.
- Empty slots retain the frame, dimmed glass and a small pixel placeholder (cross or dot).
- Selected slots use the accent glow.
- Error state uses a red frame flash; success uses a green flash and a short signed value popup.

Export item art as pixel-perfect PNG. Keep editable layered Figma/PSD sources and slot/button state variants. Localize all button labels, item names and descriptions.

## 2. Inventory screen

Show two recessed containers side by side:

| Container | Capacity | Contents |
| --- | ---: | --- |
| Player luggage | 4 slots | Player-use items |
| Vehicle luggage | 3 slots | Vehicle items |

Use one unique item per slot; items do not stack. Store no more than one item of any type in the same inventory. Reject a duplicate with a red slot flash and refusal feedback. Transfers are type-restricted: player items go only in player slots, vehicle items only in vehicle slots. Dropping destroys the item and frees its slot.

Controls below the containers or in one aligned action block:

- **Use:** enabled only for a selected usable item.
- **Drop:** enabled only for a selected occupied slot.
- **Close:** always enabled.

Buttons expose normal, hover, pressed and disabled states. Disabled buttons are grey and have no glow.

Interaction:

- Click selects a slot.
- Double-click uses a usable item.
- Arrow keys move selection; Enter uses; Delete drops; Escape closes.

## 3. Fuel shop

Two map-selected layouts:

- **Big Fuel Shop:** 6 columns × 1 row.
- **Small Fuel Shop:** 3 columns × 1 row.

The window contains:

1. Shop goods in the upper recessed container.
2. Player inventory below, with the same four slots and frame treatment as the inventory screen.
3. Action/information area with selection description, prices, balance and controls.

Each shop carries at most one position of each item type. Shuffle goods on every opening. Goods may be absent; show an empty styled cell. After an item is bought, its cell becomes empty and that item cannot be bought again in that visit.

Controls:

- **Buy:** enabled when a shop item is selected and the player has sufficient currency.
- **Sell:** enabled when an owned player-inventory item is selected; sale price is 50% of its base price.
- **Close:** always enabled.

Selecting a shop item shows its price and description. Selecting an owned item shows its sale value. Drag-and-drop sale is optional. Arrow keys navigate; Enter buys or sells the current selection; Escape closes.

## 4. Items and effects

### Player luggage (4 slots)

| Item | Effect | Use | Notes |
| --- | --- | --- | --- |
| Water | +1 player condition | Use | Consumed |
| Hot dog | +1 player condition | Use | Consumed |
| First-aid kit | +3 player condition | Use | Consumed |

Player condition is clamped to a balance-defined maximum.

### Vehicle luggage (3 slots)

| Item | Effect | Duration | Notes |
| --- | --- | --- | --- |
| Repair kit | +3 vehicle condition | Instant | Consumed |
| “Tree” air freshener | −50% chance of receiving 100% damage from a road event | Until end of trip | Remains active until trip ends |
| “Square” air freshener | −15% fuel consumption | Until end of trip | Remains active until trip ends |

Vehicle condition is clamped to a balance-defined maximum. Air fresheners activate trip-long buffs. Re-activating a buff of the same type does not stack; duplicate type remains prohibited. Show active buffs in the HUD with an icon and “until end of trip” indication/timer.

## 5. Movement points and economy

Award movement points during driving according to a balance-defined formula (distance, speed, events, or other approved inputs). Show the points counter in the HUD.

Allow conversion of points to game currency in the fuel shop; inventory conversion is optional. The conversion UI shows points, currency, rate preview, Exchange control and confirmation. Reject exchanges greater than the available points and amounts below one conversion unit.

Display currency in the shop header and HUD. Purchases subtract currency; selling adds 50% of base price. Negative balance is impossible.

**Balance inputs to define before implementation:** item base prices, player/vehicle condition maxima, movement-point formula and points-to-currency exchange rate. Suggested example only: 100 points = 1 coin; this is not an approved value.

## 6. Feedback states

| Event | Required feedback |
| --- | --- |
| Slot selected | Accent glow on the instrument frame |
| Not enough currency | Buy disabled and red flash |
| Duplicate item | Red slot flash and refusal sound |
| Purchase or sale succeeds | Green flash and signed amount popup |
| Empty shop slot | Dim glass and placeholder |
| Active buff | HUD icon and “until end of trip” label/timer |

All slot and button states—normal, hover, pressed, disabled, selected, error and success—must be visually designed and implemented.

## 7. Technical and responsive requirements

- Grid rhythm based on 8px; icon source sizes 32×32 or 48×48px; slot target 64×64px unless responsive layout requires proportional scaling.
- Preserve pixel crispness (no smoothing or fractional artwork scaling).
- Big and small shop layouts must adapt cleanly to the selected store type and narrow screens.
- Inventory groups and shop goods must remain clear at desktop and mobile sizes.
- Use localization keys for all user-facing labels and descriptions.
- Maintain keyboard and pointer/touch access to selection and actions.
- Respect the existing HUD/dialogue colors and inset style; do not introduce a separate visual theme.

## 8. Acceptance criteria

1. Inventory shows player and vehicle containers side by side with 4 and 3 slots; every slot has the frame/glass treatment. Use, Drop and Close are functional.
2. Shop supports 6×1 Big and 3×1 Small layouts; player inventory appears below. Buy, Sell at 50%, and Close are functional.
3. Duplicate stacks are rejected; goods are shuffled on open, each type appears at most once, empty cells are supported, and purchased goods disappear.
4. All six item types apply the specified effects, consume or persist as specified, and condition values clamp to balance maxima.
5. Movement points accrue during driving; balance and conversion are displayed and validated; negative currency is prevented.
6. Visual treatment matches the approved HUD/dialogue inset and glass language.
7. All slot and button states are implemented.
8. Automated model/economy checks and Chromium/WebKit layout checks pass; visual acceptance covers desktop, mobile, both shop types, empty stock, insufficient currency, duplicate rejection, buffs, purchase, sale and keyboard navigation.

