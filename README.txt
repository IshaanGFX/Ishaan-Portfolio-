GARV PORTFOLIO — UPDATED FRONTEND

Main files:
- index.html: redesigned homepage
- contact.html: standalone contact page
- hire.html: existing project enquiry/service page (kept)
- graphic-design.html: existing dynamic Graphic Design gallery (kept)
- admin.html: existing admin dashboard (unchanged)
- styles.css: shared styles and responsive layouts
- portfolio.js: mobile menu, Supabase presence/projects, dynamic ribbons and Formspree contact form
- illu.png, pre.png, afte.png: existing toolkit assets

Backend connections preserved:
- Supabase project URL and publishable key remain in portfolio.js.
- Published projects continue loading from portfolio_projects.
- Graphic Design ribbon filters the exact category "Graphic Design".
- The second ribbon uses all published projects, including logos or other categories, and moves in the opposite direction.
- Presence indicator continues reading portfolio_presence.
- Contact form continues submitting to the existing Formspree endpoint https://formspree.io/f/moewlzbq.
- The existing admin.html is included unchanged.

Navigation:
- Contact links now open contact.html.
- About remains the final main content section on the homepage.
- Location details/card have been removed from the contact page.
- hire.html and graphic-design.html remain available.

Important:
- Keep these files in the same folder/repository.
- Do not replace the Supabase publishable key or Formspree endpoint.
- Add/publish logo thumbnails and other creative work through the existing admin dashboard; they will appear in the second ribbon automatically.
- Keep admin.html unchanged unless you intentionally want to modify the dashboard.
