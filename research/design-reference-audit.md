# Design reference implementation

All ten requested repositories were consulted. These are applications of their design patterns, not claims that ten packages were installed. No new runtime dependencies, external font requests, paid assets or account services were added.

| Reference | Material reviewed | Applied in Navora |
| --- | --- | --- |
| [Taste Skill](https://github.com/Leonxlnx/taste-skill) | `skills/taste-skill/SKILL.md`, plain-language writing guide | Start inside the research task, plain control names, retained source caveats, narrow profile prose and browser review at real sizes. |
| [UI UX Pro Max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) | Skill, full quick reference, education research dashboard design search | Visible labels, 44px controls, native selects, keyboard focus, no horizontal page overflow, systematic mobile checks. Its portfolio-grid recommendation was rejected as unsuitable for a directory. |
| [Awesome Design MD](https://github.com/VoltAgent/awesome-design-md) | Linear analysis and collection documentation | Shared color, space, radius and duration tokens; clear surface levels; selection uses restrained lavender. Current rules documented in DESIGN.md. |
| [Impeccable](https://github.com/pbakaus/impeccable) | Skill, polish, craft floor and Operate guides | Preserve product identity; fix shared causes, unify profiles and forms, replace repeated page-entry motion with local expansion feedback, verify rendered pages and interaction paths. |
| [React Bits](https://github.com/DavidHDev/react-bits) | AnimatedContent registry implementation | Short directional reveal for newly expanded university content, using native CSS; reduced motion resolves immediately. No scroll blocking or React/GSAP bundle added. |
| [shadcn/ui](https://github.com/shadcn-ui/ui) | Field/input example and component documentation | Explicit field/label/input grouping and consistent focus, border and control sizing in university search and advanced filters. |
| [Magic UI](https://github.com/magicuidesign/magicui) | Magic UI skill and BlurFade implementation | Restrained fade/translation vocabulary and responsive mentor interactions; native CSS adaptation retains the existing chat, with no extra artificial reply delay. |
| [Website Designs](https://github.com/chrislemke/website_designs) | Minimalism guide | Clear content hierarchy, limited palette, aligned reading widths and reduced ornament; existing requested glass and cat identity retained. |
| [Tailark](https://github.com/tailark/blocks) | Dusk hero-section-one header | Responsive navigation disclosure, explicit open state, large menu targets, Escape/focus recovery, and desktop navigation restoration after resize. Native implementation suits this static app. |
| [Design Resources for Developers](https://github.com/bradtraversy/design-resources-for-developers) | Font, icon, image compression and design-system resource categories | Keep existing licensed self-hosted fonts, reusable SVG menu icon, WebP college marks, stable image spaces and no new stock imagery or tracking requests. |

## Verification

`design-browser-check.cjs` visits Explore, Deadlines, Funding, SAT & aid, Tracker, Universities, a liberal arts college profile, a university profile and Privacy at 320, 390, 768 and 1440 CSS pixels. It checks page bounds, empty search/reset, expansion content, mobile menu/Escape, account opening, chat bounds and page errors. This does not exercise Google OAuth or send personal chat messages.

The existing UI repairs test additionally decodes all 200 university logos, checks funding-calculator stability and 200% zoom. Source validation checks all 400 profile records. Screenshots were reviewed locally for directory and mobile composition.

Impeccable alignment flagged a 5px optical difference between the tulip illustration and heading; the wordmark grouping is intentional. Its static detector repeats a shared legacy card-focus warning on generated profiles; current shared CSS replaces the inset stripe with a complete outline. A historical kicker remains bound to the view-state code; hide its duplicate visual label rather than removing its state target.
