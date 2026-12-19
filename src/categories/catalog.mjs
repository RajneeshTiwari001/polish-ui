export const categories = {
  Portfolio: { component: 'showcase', scope: 'a hero section with an h1 and portfolio content' },
  Dashboard: { component: 'dashboard', scope: 'a .dashboard container with .summary-cards for the progress scene' },
  Landing: { component: 'showcase', scope: 'a hero section with an h1 and optional .features-grid or .pricing-grid' },
  Business: {
    scope: 'service cards and testimonial blocks',
    selector: '.service-card, .testimonial, [data-polish-service]',
    style: 'border-inline-start: 4px solid #0f9488; padding: 1.5rem; border-radius: 12px; box-shadow: 0 8px 30px #13264414;'
  },
  Blog: {
    scope: 'reading typography for articles',
    selector: 'main article, .post-content, [data-polish-article]',
    style: 'max-inline-size: 68ch; margin-inline: auto; font-family: Georgia, serif; font-size: 1.125rem; line-height: 1.8; overflow-wrap: anywhere;'
  },
  Ecommerce: {
    scope: 'product cards on catalogue pages',
    selector: '.product-card, [data-polish-product]',
    style: 'border-radius: 18px; border: 1px solid #8885; padding: 1rem; box-shadow: 0 8px 24px #14204412;'
  }
};
