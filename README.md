# AWTD Meta Calculator

A single-file scoring and tracking tool for **Anime World Tower Defense**. It ranks every unit on a 100-point meta scale so you can compare units objectively instead of by feel.

Open `index.html` in any modern browser, or use the live version on GitHub Pages. There is no build step, no dependencies and no server, and your data stays in your browser's local storage.

## Features

- **825-unit roster** built from awtd-wiki.fyi data, including evolutions, with wiki artwork icons, rarity (R to MR+++), element and passives for each unit.
- **Wiki-style unit pages** with overview, ability, evolution chain and requirement images, plus an infobox (stamina, placement, leader buff, buffer and category-buff multipliers).
- **Official Tiers**: the community's January 2026 tier list as roles (Early/Late damage per element, Overall, Support, Buffers, Farms), with a fitted Role Score out of 10 that seeds each listed unit's ratings.
- **Rate Units** grid and an Unrated state, so only rated units appear in the Tier List.
- **Content Updates** tab with the wiki's patch notes and recently updated units.
- **89 categories** with wiki-sourced membership, adjustable weights and drag-to-rank ordering.
- **100-point scoring** across:
  - rarity, obtainability and availability
  - category grade and category buffs
  - Meta Bonuses and Penalties checklist (including Meta Definer)
  - Star Recommendation (Progressive, Infinite, Support)
  - World Performance (Star Path, Raid/Legend, Abyss, Early Game, Late Game)
  - multi-element access bonus, Abyss Platinum Star and the rainbow **Meta Star**
- **Units browser** with filters for rarity, element, category, passive, category buff, tier, evaluation status and event status. Filters persist until you change them.
- **Live Tier List**, **Statistics** and **Abyss** views, plus a downloadable score card image.
- **Baseline stats** for R–UR units from the old Fandom wiki (peak-converted, tagged so they can be re-checked for buffs), plus a Stats filter (has / missing / baseline).
- **In-game stats & tags** (Placement, Damage Type) for units recorded in game, with inferred tags for the rest, plus a per-unit **Buffs & Traits calculator** (conditional buffs, stacks, DOT/unique damage, editable traits).
- **Wiki page importer** for saved awtd-wiki.fyi pages (`.mht` or `.html`), covering unit pages, the units index and category pages.
- **Undo history**, import/export share codes and per-unit score history.
- **Customisable UI** with theme presets, accent colours, glass blur, transparency, glow, corner radius, UI scale, font size, layout density and animation intensity.

## Usage

1. Open `index.html` in a browser.
2. Go to **Units**, pick a unit and press **Calculate**.
3. Set its elements, star ratings, World Performance and Meta checklist.
4. The score, tier and strengths/weaknesses update live. Check the **Tier List** to see where it ranks.

## Tech

Vanilla HTML, CSS and JavaScript in one file. State is saved to `localStorage`.

## Credits

Unit, rarity, element and category data sourced from the community AWTD wiki. This is an unofficial fan tool and is not affiliated with the game or its developers.
