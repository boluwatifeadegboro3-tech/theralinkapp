

## Reorganize Footer Layout

The footer links are currently wrapping awkwardly on mobile. Looking at the screenshot, the user wants a cleaner, more organized layout.

### Changes

**`src/components/Footer.tsx`**
- Group the links into logical rows using a grid or structured flex layout
- Row 1: For Therapists | Get Help | Privacy Policy
- Row 2: Terms | Contact | DPA
- Row 3: Safeguarding | Acceptable Use | © 2026
- Remove the pipe separators and use consistent spacing/gaps instead
- Center-align all rows with uniform gap sizing

