// Defaults apply only when no explicit data-preset is supplied.
export const categories = {
  Portfolio: { component: 'showcase', preset:'orbit', scope:'a .hero or #hero with an h1, .skills-grid and .projects-grid' },
  Dashboard: { component:'dashboard', preset:'bento', scope:'.dashboard, .sidebar, .summary-cards, .card and .task-item' },
  Landing: { component:'showcase', preset:'liquid', scope:'.hero with an h1, .features-grid and .pricing-grid' },
  Business: { component:'showcase', preset:'luxury', scope:'.service-card, .testimonial or [data-polish-service]', selector:'.service-card,.testimonial,[data-polish-service]' },
  Blog: { component:'showcase', preset:'luxury', scope:'main article, .post-content or [data-polish-article]', selector:'main article,.post-content,[data-polish-article],.post-card' },
  Ecommerce: { component:'showcase', preset:'bento', scope:'.product-card or [data-polish-product] on catalogue pages', selector:'.product-card,[data-polish-product]' }
};
