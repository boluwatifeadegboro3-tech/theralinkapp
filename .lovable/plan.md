
## What's happening

The footer Contact link uses `href="mailto:info@theralinkapp.me"`. This is technically correct HTML, but the **Lovable preview iframe** has sandbox restrictions that block `mailto:` protocol links from launching a mail client. It works on the published URL (`theralinkapp.lovable.app`) for real users.

However, since it's confusing in the preview, the cleanest fix is to replace the `mailto:` with a dedicated `/contact` route — a simple contact page with the email address displayed and a mailto button. This works in both environments.

## Plan

### 1. Create `src/pages/Contact.tsx`
A clean, minimal contact page matching the site design:
- Theralink logo centred at top
- Heading: "Get in touch"
- Short description: "Have a question or want to learn more? Reach out to our team."
- Large email button: `mailto:info@theralinkapp.me` — so clicking it still opens the mail client on a real device
- Email address displayed as plain text below for copy-paste
- Back link to home

### 2. Register the route in `src/App.tsx`
Add `{ path: "/contact", element: <Contact /> }` to the router.

### 3. Update `src/components/Footer.tsx`
Change the Contact `<a>` tag to a `<Link to="/contact">` so it routes within the app instead of trying to launch a mail client inside the iframe.

```tsx
// Before
<a href="mailto:info@theralinkapp.me" ...>Contact</a>

// After
<Link to="/contact" ...>Contact</Link>
```

No database changes needed. Three files touched total.
