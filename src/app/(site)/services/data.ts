export type Service = { name: string; icon: string; time: string; best: string; gets: string[]; service: string; href?: string };

/** "What you get" cards on /services. `service` matches an option in the contact form. */
export const SERVICES: Service[] = [
  {
    name: 'Shopify stores', icon: '/assets/icons/shopify.svg', time: '3–6 weeks', service: 'Shopify store',
    best: 'D2C brands launching or moving to Shopify.',
    gets: ['Custom theme, not a template', 'Payments, shipping and GST set up', 'Product upload and migration', 'Speed and SEO basics done right', '30 days of free support'],
  },
  {
    name: 'WooCommerce', icon: '/assets/icons/woocommerce.svg', time: '3–6 weeks', service: 'WooCommerce store',
    best: 'Brands that want full control on WordPress.',
    gets: ['Fast, secure WordPress build', 'Razorpay or Stripe checkout', 'Hosting and backups set up', 'An admin your team can run'],
  },
  {
    name: 'Web & mobile apps', icon: '/assets/icons/react.svg', time: '8–16 weeks', service: 'Mobile app',
    best: 'Customer apps and internal tools.',
    gets: ['React web app or React Native app', 'iOS and Android from one codebase', 'APIs, login and payments', 'Play Store and App Store launch'],
  },
  {
    name: 'SaaS products', icon: '/assets/icons/nextdotjs.svg', time: '8–12 weeks', service: 'SaaS / web app',
    best: 'Founders taking an idea to paying users.',
    gets: ['MVP scoped to what matters', 'Sign-up, dashboards, roles', 'Subscriptions and billing', 'Cloud deploy and monitoring'],
  },
  {
    name: 'CRM & automation', icon: '/assets/icons/hubspot.svg', time: '2–4 weeks', service: 'Something else',
    best: 'Teams losing leads in chats and sheets.',
    gets: ['CRM set up or built for you', 'WhatsApp follow-ups on autopilot', 'Order and lead dashboards', 'Training for your team'],
  },
  {
    name: 'AI chatbots & backend', icon: '/assets/icons/langchain.svg', time: '2–4 weeks', service: 'AI chatbot',
    best: 'Answering customers 24/7 on site and WhatsApp.',
    gets: ['Chatbot trained on your products', 'Order status and FAQ answers', 'Hand-off to a real person', 'APIs, servers and databases'],
  },
  {
    name: 'Brand identity', icon: '/assets/icons/figma.svg', time: '4–5 weeks', service: 'Brand identity', href: '/brand-identity',
    best: 'New brands and brands ready for a refresh.',
    gets: ['Logo and visual system', 'Colours and typography', 'Packaging and social kit', 'Brand guidelines'],
  },
  {
    name: 'Ads & growth', icon: '/assets/icons/meta.svg', time: 'Monthly', service: 'Ads & marketing',
    best: 'Stores ready to scale sales.',
    gets: ['Meta and Google Ads', 'Landing pages that convert', 'Email and WhatsApp flows', 'Clear monthly reports'],
  },
];

export const FAQ: [string, string][] = [
  ['How much does a Shopify store cost?', 'It depends on the number of pages, custom features and products to migrate. After a free call we send a fixed price in writing, so there are no surprise invoices.'],
  ['How long does a project take?', 'Most Shopify and WooCommerce stores go live in 3 to 6 weeks. Apps and SaaS products usually take 8 to 16 weeks. You get a timeline before we start.'],
  ['Do I own the code and designs?', 'Yes. Your store, code, designs and accounts stay in your name from day one.'],
  ['Do you work with brands outside India?', 'Yes. We work with founders across India and abroad, over WhatsApp, email and video calls.'],
  ['What happens after launch?', 'Every project includes 30 days of free support. After that you can choose a monthly care plan or call us only when you need us.'],
  ['Can you fix or speed up my existing store?', 'Yes. We audit speed, SEO and conversion on your current store and fix what holds sales back, without rebuilding everything.'],
];
