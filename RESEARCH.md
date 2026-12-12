# Phil's menu reference for The Philly Hustle

Checked December 11, 2026 against the [official Phil's Cheesesteaks & More website](https://www.bakersfieldcheesesteak.com/), particularly its Visual Menu, Full Menu, ordering guide, and Visit Us sections. The site's displayed prices are described there as **in-store pickup** prices. Delivery prices can differ, and any published menu, price, offer, or hours can change. The limited-time Summer Sale is included in the catalog as reference content, with availability unverified.

The complete reference catalog is in [src/menu.ts](src/menu.ts). It records 39 listed products and extras across cheesesteaks, sides, burgers, combos, drinks, and add-ons. The first game day focuses on five published items: Philly Cheesesteak, Cheesesteak Whiz, Cheesesteak Fries, Fries Steak Sandwich, and Combo All Day. Other dishes have proposed game unlock days. Those unlock days are **game design**, not restaurant facts.

## Ordering details published by Phil's

- “Wit” means with onions; “witout” means without onions.
- The site names Cheez Whiz and American cheese as cheese options.
- It mentions peppers, extra cheese, extra meat, and extra patties as add-ons. Its Full Menu lists extra cheese at $1.62 and extra meat or patty at $2.17.
- Combo All Day is listed with a sandwich, small fries, and Coca-Cola or Sprite; the site lists substitution of onion rings for fries at $2.17.
- The menu includes Coca-Cola, Sprite, bottled water, and a cup of ice.

## Restaurant context

Phil's lists its location as **1112 19th St, Bakersfield, CA 93301**, its hours as **Monday–Saturday, 10:30 AM–3:00 PM; closed Sunday**, and its main phone as **(661) 323-1084**. Its story describes a start in a portable trailer, then moving to the former Burger Hut store. It presents North Philadelphia roots and use of Cheez Whiz as part of its identity. These are site claims, not independently verified historical facts.

## Game data boundary

All ingredient costs, operating expenses, tips, profit, starting capital, inventory amounts, cooking times, demand, and equipment prices are fictional game systems. The `listedPrice` values in `src/menu.ts` represent the official site's displayed pickup prices as checked above. They should not be treated as guaranteed live checkout totals.

Restaurant photos and logos have **not** been copied into the game. Game artwork should be original. The game title, **The Philly Hustle**, is the user's chosen title; the catalog reflects the real business's published menu.
