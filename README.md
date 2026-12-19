# Polish UI · v5 development

Choose one folder. Copy its JavaScript file beside your existing HTML and follow the folder README. The script includes its styles. No npm or separate CSS is needed for installation.

| Folder | Script | Status |
| --- | --- | --- |
| [Portfolio](Portfolio/) | portfolio.js | Studio preview |
| [Dashboard](Dashboard/) | dashboard.js | Studio preview |
| [Landing](Landing/) | landing.js | Studio preview |
| [Business](Business/) | business.js | Basic service and testimonial card styles |
| [Blog](Blog/) | blog.js | Basic reading typography |
| [Ecommerce](Ecommerce/) | ecommerce.js | Basic product card styling |

Use one category script per page. The root polish.js is the legacy version retained for compatibility. Do not combine it with a category script.

## Development

Use Node.js 20 or newer. Change shared sources under src/ and category settings in src/categories/catalog.mjs. Run npm run build and npm test before committing. The build regenerates both files in each category folder. The Studio bundles include shared theme CSS and one layout module per category. The three basic previews embed their own small stylesheet.

The Studio preview is intended for static pages. It checks the DOM at startup. Test your layout, navigation, mobile viewport and forms before deployment. The v5 component-by-component editor is planned.

MIT. See LICENSE.
