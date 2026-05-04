🥭

**KATHUA FRESH**

Eat Healthy | Live Fresh

**PRODUCT REQUIREMENTS DOCUMENT (PRD)**

Fresh Fruit & Healthy Food Ordering Platform

Version 1.0 | March 2026 | Confidential

| **Brand Name**    | Kathua Fresh                        |
| ----------------- | ----------------------------------- |
| **Tagline**       | Eat Healthy \| Live Fresh           |
| **Document Type** | Product Requirements Document (PRD) |
| **Version**       | 1.0                                 |
| **Date**          | March 2026                          |
| **Status**        | Draft - Ready for Development       |
| **Prepared For**  | Development Team / Stakeholders     |

**1\. PROJECT OVERVIEW**

## **1.1 Brand Vision**

Kathua Fresh is a premium healthy food brand based in Kathua (J&K), India, specializing in fresh fruit cups, fruit bowls, fresh juices, smoothies, sprouts, and healthy ready-to-eat snacks. The brand philosophy is rooted in freshness, hygiene, and nutritional integrity - delivering nature's best with zero compromises.

## **1.2 Platform Goal**

Build a scalable, mobile-first food ordering platform that provides customers with a seamless, fast, and premium digital experience - from discovering products to placing orders and tracking delivery. The platform must reflect the brand's premium identity through cinematic visuals, smooth animations, and an intuitive UX.

## **1.3 Business Objectives**

- Establish Kathua Fresh's digital presence with a world-class website
- Enable direct online ordering with a fast, frictionless checkout flow
- Build customer loyalty through a personalized user dashboard
- Provide an admin panel for complete business operations management
- Support future scalability for city-wide or regional expansion
- Increase brand awareness through SEO, social sharing, and PWA capabilities

## **1.4 Target Audience**

- Health-conscious individuals aged 15-45
- Gym-goers, fitness enthusiasts, and athletes
- Students and working professionals seeking quick healthy meals
- Families looking for fresh, hygienic, ready-to-eat options
- People with dietary preferences (low sugar, high fiber, natural foods)

**2\. TECHNOLOGY STACK**

| **Layer**          | **Technology**          | **Justification**                                                    |
| ------------------ | ----------------------- | -------------------------------------------------------------------- |
| Frontend Framework | Next.js 14 (App Router) | SSR, SSG, ISR for SEO; file-based routing; streaming                 |
| Styling            | Tailwind CSS v3         | Utility-first; responsive breakpoints; consistent design tokens      |
| Animations         | Framer Motion v11       | Production-grade declarative animations; gesture support             |
| Backend / BaaS     | Supabase                | Postgres + Auth + Storage + Realtime out of the box                  |
| Database           | Supabase PostgreSQL     | Relational schema; Row Level Security (RLS); real-time subscriptions |
| Authentication     | Supabase Auth (Custom)  | Phone number login (no OTP) for users; Email+Password for admins     |
| File Storage       | Supabase Storage        | CDN-backed image storage for product photos                          |
| Hosting            | Vercel                  | Edge network; instant deployments; preview URLs; analytics           |
| Payments           | Razorpay / UPI          | Architecture ready; webhook support; PCI-compliant                   |
| PWA                | next-pwa (Workbox)      | Service worker; installable app; offline support                     |
| State Management   | Zustand                 | Lightweight; works with Next.js App Router                           |
| Form Handling      | React Hook Form + Zod   | Type-safe validation; minimal re-renders                             |
| Image Optimization | Next.js Image Component | Automatic WebP conversion; lazy loading; CDN                         |
| SEO                | Next.js Metadata API    | generateMetadata; Open Graph; JSON-LD structured data                |
| Email (Admin)      | Resend / Nodemailer     | Order confirmation emails; admin alerts                              |

**3\. AUTHENTICATION SYSTEM**

## **3.1 User Authentication - Phone Number Login (No OTP)**

Users log in using only their phone number - no OTP verification is required. This provides a frictionless, fast login experience ideal for repeat customers on mobile devices.

**3.1.1 User Login Flow**

- User clicks 'Sign In' or 'Login' button in the navbar or checkout page
- A modal or dedicated login page appears with a phone number input field
- User enters their 10-digit Indian mobile number (with +91 prefix auto-applied)
- User taps 'Continue' - no OTP is sent
- System checks Supabase users table: if phone exists → login immediately, if new → auto-create account
- User is redirected to their previous page or the dashboard

**3.1.2 Technical Implementation**

- Use Supabase custom auth with phone number as unique identifier
- Store user record in custom \`users\` table with phone as primary key identifier
- Generate a Supabase session token upon first phone number submission
- Set session cookie (httpOnly, secure) for persistent login across sessions
- Use Next.js middleware to protect authenticated routes (dashboard, checkout)
- Phone number must be validated: exactly 10 digits, Indian format

## **3.2 Admin Authentication - Email + Password**

Admins log in using an email address and password. This is separate from the user auth system and provides an additional layer of security for the admin panel.

**3.2.1 Admin Login Flow**

- Admin navigates to /admin/login (hidden URL, not linked publicly)
- Admin enters registered email address and password
- System validates credentials against Supabase Auth (email/password provider)
- On success: JWT token issued, admin session stored, redirected to /admin/dashboard
- On failure: error message shown, max 5 retry attempts, then 15-minute lockout

**3.2.2 Admin Security Rules**

- Admin accounts can only be created manually via Supabase dashboard (no self-registration)
- Admin role stored in \`user_roles\` table with role = 'admin'
- All admin API routes protected by middleware that validates JWT + admin role
- Session expires after 8 hours of inactivity
- Admin login attempts logged for audit purposes
- Password must be minimum 12 characters with complexity requirements

**4\. DESIGN SYSTEM**

## **4.1 Color Palette**

| **Token Name**     | **Hex Value**     | **Usage**                                          |
| ------------------ | ----------------- | -------------------------------------------------- |
| brand-primary      | #2ECC71 / #16A34A | Primary CTAs, active states, nav accents, headings |
| brand-secondary    | #FFA726           | Highlights, badges, offer tags, secondary buttons  |
| brand-bg           | #FFF8E1           | Page backgrounds, section alternates               |
| brand-dark         | #1A1A2E           | Main headings, high-contrast text                  |
| brand-gray         | #555555           | Body text, descriptions, placeholders              |
| brand-light-green  | #E8F8F0           | Card backgrounds, chip fills, info boxes           |
| brand-light-orange | #FFF3E0           | Offer section bg, warning states                   |
| brand-white        | #FFFFFF           | Cards, modals, input backgrounds                   |
| brand-border       | #E2E8F0           | Dividers, input borders, card borders              |
| brand-success      | #22C55E           | Order success, in-stock indicators                 |
| brand-error        | #EF4444           | Validation errors, out-of-stock                    |
| brand-warning      | #F59E0B           | Low stock alerts, pending orders                   |

## **4.2 Typography**

| **Element**          | **Font**                     | **Size** | **Weight**   |
| -------------------- | ---------------------------- | -------- | ------------ |
| Display / Hero Title | Playfair Display or Fraunces | 64-80px  | 700 Bold     |
| Section Heading (H1) | Inter or Plus Jakarta Sans   | 40-48px  | 700 Bold     |
| Card Heading (H2)    | Inter                        | 24-28px  | 600 SemiBold |
| Sub-heading (H3)     | Inter                        | 18-20px  | 600 SemiBold |
| Body Text            | Inter                        | 15-16px  | 400 Regular  |
| Caption / Helper     | Inter                        | 12-13px  | 400 Regular  |
| Button Text          | Inter                        | 14-15px  | 600 SemiBold |
| Price                | Inter / Tabular              | 18-22px  | 700 Bold     |
| Nav Links            | Inter                        | 14px     | 500 Medium   |

## **4.3 Spacing & Layout**

- Base spacing unit: 4px (Tailwind default)
- Container max-width: 1280px, centered with horizontal padding 16px (mobile) to 64px (desktop)
- Card border-radius: 16px (product cards), 12px (info cards), 8px (buttons, inputs)
- Card shadows: subtle - box-shadow: 0 4px 24px rgba(0,0,0,0.06)
- Section vertical padding: 64px desktop, 40px mobile
- Grid: 4-column desktop, 2-column tablet, 1-column mobile for product cards

## **4.4 Component Library (Custom Tailwind Components)**

- &lt;ProductCard /&gt; - Image, Name, Price, Short Description, Add to Cart
- &lt;CategoryChip /&gt; - Icon + Label, hover + active states
- &lt;QuantitySelector /&gt; - Minus, Count, Plus with animated transitions
- &lt;Badge /&gt; - Variants: Fresh, BestSeller, Offer, OutOfStock
- &lt;PrimaryButton /&gt; - Green gradient, hover shimmer effect
- &lt;GhostButton /&gt; - Transparent with green border
- &lt;FloatingCartBar /&gt; - Mobile sticky bar showing cart count + total
- &lt;ToastNotification /&gt; - Animated slide-in for cart/order confirmations

**5\. ANIMATION SYSTEM (FRAMER MOTION)**

## **5.1 Animation Philosophy**

All animations should feel natural, purposeful, and performant. They should enhance the user experience without causing cognitive overload. Every animation has a function: guide attention, confirm an action, or create delight.

| **Animation Type**       | **Component**     | **Framer Motion Config**                                |
| ------------------------ | ----------------- | ------------------------------------------------------- |
| Hero video fade-in       | HeroSection       | initial: opacity 0 → animate: opacity 1, duration: 1.2s |
| Section reveal on scroll | All sections      | whileInView: y:40→0, opacity:0→1, viewport: once:true   |
| Product card hover       | ProductCard       | whileHover: scale:1.03, shadow increase, y:-4           |
| Add to cart bounce       | Cart icon         | keyframes: \[1, 1.3, 0.9, 1.1, 1\], duration: 0.4s      |
| Category card slide-in   | CategoriesSection | staggerChildren: 0.08s, x:-30→0                         |
| Page transitions         | All pages         | AnimatePresence with fade + slide, duration: 0.3s       |
| Floating button pulse    | WhatsApp FAB      | animate: scale \[1, 1.1, 1\], repeat: Infinity, 2s      |
| Navbar hide on scroll    | Navbar            | useScroll + useMotionValue, translateY -80→0            |
| Cart drawer slide        | CartSidebar       | x: 400→0, opacity: 0→1, ease: easeOut                   |
| Toast notification       | ToastNotification | y:-20→0, opacity:0→1, auto-dismiss after 3s             |
| Image gallery zoom       | GallerySection    | whileTap: scale:1.05, layout animation                  |
| Offer banner scroll      | OffersBanner      | Marquee animation - infinite horizontal scroll          |

## **5.2 Scroll Animation Setup**

All sections below the hero use a shared \`useInView\` pattern:

- Threshold: 0.1 (trigger when 10% visible)
- Once: true (animate only on first appearance)
- Stagger: 0.1s between child elements
- Duration: 0.6s ease-out for standard reveals

**6\. HOMEPAGE ARCHITECTURE & PAGE STRUCTURE**

## **6.1 Hero Section**

| **Component**        | HeroSection                                                                           |
| -------------------- | ------------------------------------------------------------------------------------- |
| **Layout**           | Full-viewport (100vw × 100vh), cinematic                                              |
| **Background**       | Autoplay looping video of fresh fruits (muted, no controls), fallback: gradient image |
| **Overlay**          | Dark gradient overlay (rgba(0,0,0,0.45)) for text readability                         |
| **Content**          | Centered vertically and horizontally                                                  |
| **Headline**         | "Pure. Fresh. Yours." - Large serif display font                                      |
| **Tagline**          | "Handpicked fruits & healthy bowls, prepared fresh daily in Kathua"                   |
| **CTA Buttons**      | Primary: 'Order Now' (green) \| Secondary: 'Explore Menu' (outlined white)            |
| **Animation**        | Video fade-in + text reveal with stagger (Framer Motion)                              |
| **Mobile**           | Video replaced with high-quality image on mobile for performance                      |
| **Scroll Indicator** | Animated bouncing arrow below fold                                                    |

## **6.2 Announcement / Marquee Banner**

A thin horizontal ticker below the hero showing: Free Delivery on orders above ₹199 • 100% Fresh • No Preservatives • New: Watermelon Juice Now Available!

## **6.3 Categories Section**

| **Layout**      | Horizontal scroll on mobile, 6-column grid on desktop                              |
| --------------- | ---------------------------------------------------------------------------------- |
| **Card Design** | Rounded pill/square with fruit emoji/icon, gradient background per category        |
| **Categories**  | Fruit Cups \| Fruit Bowls \| Fresh Juice \| Smoothies \| Sprouts \| Healthy Snacks |
| **Interaction** | Tap → navigates to /menu?category=&lt;slug&gt;                                     |
| **Animation**   | Stagger slide-in from left on scroll entry                                         |

## **6.4 Best Sellers Section**

| **Layout**       | 4-column grid (desktop), 2-col (tablet), horizontal scroll (mobile)                          |
| ---------------- | -------------------------------------------------------------------------------------------- |
| **Product Card** | Image (4:3 ratio), Badge (BestSeller/New/Offer), Name, Short description, Price, Add to Cart |
| **Data Source**  | Products filtered by is_bestseller = true from database                                      |
| **Max Display**  | 8 products, with 'View All' CTA                                                              |
| **Animation**    | Cards stagger fade+scale on scroll                                                           |

## **6.5 Offers & Promotions Section**

| **Layout**        | Horizontal card carousel / grid                                                       |
| ----------------- | ------------------------------------------------------------------------------------- |
| **Offer Card**    | Gradient background, offer title, description, discount badge, expiry countdown timer |
| **Admin Control** | Fully manageable via admin panel - content, image, discount %                         |
| **CTA**           | Each offer links to relevant product/category page                                    |

## **6.6 Why Choose Us Section**

| **Layout**    | 5-icon grid, alternating layout on mobile                                                                  |
| ------------- | ---------------------------------------------------------------------------------------------------------- |
| **Points**    | 100% Fresh Fruits \| No Preservatives \| Hygienic Packaging \| Fitness Friendly \| Fresh Daily Preparation |
| **Design**    | Each point: icon (custom SVG), heading, 1-line description                                                 |
| **Animation** | Count-up numbers for stats (e.g., '500+ Happy Customers', '20+ Menu Items')                                |

## **6.7 How It Works Section**

| **Layout**    | 3-step horizontal timeline (desktop), vertical steps (mobile)                    |
| ------------- | -------------------------------------------------------------------------------- |
| **Steps**     | 1\. Choose your product → 2. We prepare it fresh → 3. Pickup or delivered to you |
| **Visuals**   | Illustrated icons for each step with numbered circles                            |
| **Animation** | Sequential left-to-right reveal                                                  |

## **6.8 Health Benefits / Nutrition Section**

| **Layout**      | Split layout - text left, illustrated fruit bowl right               |
| --------------- | -------------------------------------------------------------------- |
| **Content**     | Benefits of fresh fruits: vitamins, fiber, hydration, immunity boost |
| **Interactive** | Tabbed nutrition info (hover/tap categories to see benefits)         |

## **6.9 Gallery Section**

| **Layout**        | Masonry / Pinterest-style grid of product photography             |
| ----------------- | ----------------------------------------------------------------- |
| **Image Sources** | Supabase Storage - high-resolution product photos                 |
| **Interaction**   | Click → lightbox modal with zoom (Framer Motion layout animation) |
| **Admin Control** | Gallery images manageable from admin panel                        |

## **6.10 Testimonials Section**

| **Layout**       | Auto-scrolling carousel, 3 visible at once on desktop                 |
| ---------------- | --------------------------------------------------------------------- |
| **Card Content** | Customer name, photo (optional), star rating (1-5), review text, date |
| **Data Source**  | reviews table, filtered by is_approved = true                         |
| **Animation**    | Infinite auto-scroll with pause on hover                              |

## **6.11 About Brand Section**

| **Layout**  | Two-column: image left, story text right                              |
| ----------- | --------------------------------------------------------------------- |
| **Content** | Brand story, founding mission, quality promise, team photo (optional) |
| **CTA**     | 'Learn More' → /about page                                            |

## **6.12 Contact Section**

| **Info Cards** | Phone number, WhatsApp, Email, Store address                 |
| -------------- | ------------------------------------------------------------ |
| **Map**        | Embedded Google Maps iframe showing store location in Kathua |
| **CTA**        | WhatsApp button, Call button, Direction button               |

## **6.13 Footer**

| **Columns**      | Brand logo + tagline \| Quick Links \| Menu Categories \| Contact \| Social Media |
| ---------------- | --------------------------------------------------------------------------------- |
| **Quick Links**  | Home, Menu, About, Contact, Privacy Policy, Terms of Service                      |
| **Social Icons** | Instagram, Facebook, WhatsApp - linked to brand profiles                          |
| **Newsletter**   | Email input for future newsletter subscription                                    |
| **Copyright**    | © 2026 Kathua Fresh. All rights reserved.                                         |

## **6.14 Floating UI Elements**

- WhatsApp FAB: Bottom-right corner, green circular button with WhatsApp icon, pulsing animation, opens wa.me link
- Mobile Sticky Cart Bar: Bottom of screen on mobile, shows cart item count + subtotal + 'View Cart' button
- Back to Top Button: Appears after 400px scroll, smooth scroll to top
- Sticky Navbar: Hides on scroll down, reappears on scroll up (smart hide)

**7\. NAVIGATION STRUCTURE**

## **7.1 Top Navbar**

- Left: Kathua Fresh logo (links to /)
- Center: Navigation links - Home | Menu | Categories | Best Sellers | About | Contact
- Right: Search icon, Cart icon (with badge count), Login/Profile button
- Mobile: Hamburger menu → full-screen slide-in drawer with same links
- Behavior: Transparent on hero, white/frosted glass on scroll

## **7.2 Complete Sitemap**

| **Route**               | **Page Name**               | **Auth Required** |
| ----------------------- | --------------------------- | ----------------- |
| /                       | Homepage                    | No                |
| /menu                   | Full Menu / Product Listing | No                |
| /menu?category=:slug    | Category-filtered Menu      | No                |
| /product/:slug          | Product Detail Page         | No                |
| /cart                   | Cart Page                   | No                |
| /checkout               | Checkout Page               | Yes (user)        |
| /order-confirmation/:id | Order Confirmation          | Yes (user)        |
| /profile                | User Profile                | Yes (user)        |
| /profile/orders         | Order History               | Yes (user)        |
| /profile/addresses      | Saved Addresses             | Yes (user)        |
| /about                  | About Page                  | No                |
| /contact                | Contact Page                | No                |
| /login                  | Login Page                  | No                |
| /admin/login            | Admin Login                 | No                |
| /admin/dashboard        | Admin Dashboard             | Yes (admin)       |
| /admin/products         | Product Management          | Yes (admin)       |
| /admin/categories       | Category Management         | Yes (admin)       |
| /admin/orders           | Order Management            | Yes (admin)       |
| /admin/customers        | Customer Management         | Yes (admin)       |
| /admin/reviews          | Reviews Management          | Yes (admin)       |
| /admin/homepage         | Homepage Content Management | Yes (admin)       |
| /admin/inventory        | Inventory Management        | Yes (admin)       |
| /admin/settings         | Admin Settings              | Yes (admin)       |
| /privacy-policy         | Privacy Policy              | No                |
| /terms                  | Terms of Service            | No                |

**8\. E-COMMERCE FEATURES & ORDER FLOW**

## **8.1 Product Listing Page (/menu)**

- Filters sidebar: Category, Price range, Availability (In Stock / All)
- Sort options: Popular, Price Low→High, Price High→Low, Newest
- Search bar: Real-time product search with debounce (300ms)
- Product grid: 4 cols desktop, 2 cols tablet, 1 col mobile
- Infinite scroll or pagination (configurable from admin)
- Out-of-stock products shown with greyed-out overlay and 'Currently Unavailable' badge

## **8.2 Product Detail Page (/product/:slug)**

- Hero: Large product image gallery (main image + thumbnails)
- Info: Name, price, short description, full description, nutritional info
- Quantity selector with stock limit validation
- 'Add to Cart' button with animated cart bounce feedback
- 'Order on WhatsApp' alternative CTA
- Related products section (same category)
- Customer reviews section with star ratings
- Breadcrumb navigation

## **8.3 Cart System**

- Cart state managed in Zustand store, persisted in localStorage
- Cart drawer (sidebar): slides in from right on cart icon click
- Cart page (/cart): Full page view with item details, quantities, subtotal
- Quantity update: inline +/- buttons with real-time total recalculation
- Remove item: with undo toast notification
- Promo code / coupon field with validation
- Order summary: Subtotal, Delivery charge, Discount, Grand Total
- 'Proceed to Checkout' CTA

## **8.4 Checkout Page**

- Step 1 - Login check: Prompt login if not authenticated (phone number flow)
- Step 2 - Delivery details: Select saved address or add new address
- Step 3 - Order type: Delivery / Self Pickup selection
- Step 4 - Delivery time: ASAP or schedule for later (time slots)
- Step 5 - Payment: COD / Razorpay (UPI, Card, NetBanking, Wallet)
- Step 6 - Review & Place Order
- Razorpay integration: Open Razorpay modal on 'Pay Now', handle success/failure webhooks

## **8.5 Order Confirmation Page**

- Order ID, items ordered, total paid, estimated delivery time
- Real-time order status tracker (Placed → Preparing → Ready → Out for Delivery → Delivered)
- 'Track on WhatsApp' button for real-time updates via WhatsApp
- 'Continue Shopping' CTA

**9\. USER DASHBOARD**

## **9.1 Profile Page (/profile)**

- Display: Name (if provided), Phone number, Member since date
- Edit: Name, email address (optional), profile photo
- Quick stats: Total orders, Total spent, Favorite item

## **9.2 Order History (/profile/orders)**

- List of all past orders: Order ID, Date, Items (thumbnails), Total, Status
- Expandable row or tap → order detail page
- Filter by status: All, Active, Delivered, Cancelled
- 'Reorder' button: adds same items back to cart

## **9.3 Saved Addresses (/profile/addresses)**

- List of saved delivery addresses
- Add new address: Flat/House No, Locality, Landmark, City, Pincode
- Edit or delete existing addresses
- Set default address (auto-selected at checkout)

**10\. ADMIN PANEL**

## **10.1 Admin Dashboard (/admin/dashboard)**

- KPI cards: Today's Revenue, Total Orders Today, New Customers, Pending Orders
- Revenue chart: Line graph - daily/weekly/monthly toggle
- Recent orders table: Last 10 orders with quick status update
- Low stock alerts: Products below reorder threshold
- Quick actions: Add Product, View Orders, Manage Homepage

## **10.2 Product Management (/admin/products)**

- Data table: Product image, Name, Category, Price, Stock, Status, Actions
- Add product form: Name, Slug, Category, Description, Full Description, Price, MRP, Images (upload to Supabase Storage), Nutritional info, is_active, is_bestseller, is_featured, Stock quantity
- Edit product: Pre-filled form, image update, save changes
- Delete product: Soft delete (is_deleted = true)
- Bulk actions: Activate/Deactivate multiple products

## **10.3 Category Management (/admin/categories)**

- CRUD for categories: Name, Slug, Description, Icon/Emoji, Sort order, is_active
- Drag-and-drop reordering of categories

## **10.4 Order Management (/admin/orders)**

- Full orders table with filters: Status, Date range, Customer search
- Order detail view: Customer info, items, pricing, address, payment status
- Status update dropdown: Placed → Accepted → Preparing → Ready → Out for Delivery → Delivered → Cancelled
- Print invoice / packing slip
- Add internal order notes

## **10.5 Customer Management (/admin/customers)**

- Customer list: Phone, Name, Total orders, Total spent, Last order date, Status
- Customer profile view: All orders, addresses, reviews
- Block/unblock customer account

## **10.6 Reviews Management (/admin/reviews)**

- List all reviews with approve/reject action
- Filter: Pending / Approved / Rejected
- Reply to reviews (admin reply stored in DB, shown on product page)

## **10.7 Homepage Content Management (/admin/homepage)**

- Hero Section: Edit headline, tagline, CTA button text & links, upload video/image
- Announcement Banner: Edit ticker text items
- Categories: Reorder, rename, change icons
- Best Sellers: Manually select products or auto (by order count)
- Offers Section: Create/edit/delete offer cards - title, description, discount, image, link, expiry date
- Gallery: Upload/remove gallery images
- Testimonials: Approve/feature reviews to show in testimonials
- Why Choose Us: Edit benefit titles and descriptions

## **10.8 Inventory Management (/admin/inventory)**

- Stock table: Product, Current Stock, Reorder Level, Last Updated
- Update stock quantity inline or via edit modal
- Auto mark product as 'Out of Stock' when stock reaches 0
- Low stock alert: Admin notification when stock falls below reorder_level
- Stock history log: Track all stock changes with timestamps

**11\. DATABASE SCHEMA**

## **11.1 users**

| **Column** | **Type**     | **Constraints**               | **Description**                      |
| ---------- | ------------ | ----------------------------- | ------------------------------------ |
| id         | UUID         | PK, DEFAULT gen_random_uuid() | Primary key                          |
| phone      | VARCHAR(15)  | UNIQUE, NOT NULL              | User's phone number (login key)      |
| name       | VARCHAR(100) | NULLABLE                      | User's display name                  |
| email      | VARCHAR(255) | UNIQUE, NULLABLE              | Optional email                       |
| avatar_url | TEXT         | NULLABLE                      | Profile photo URL (Supabase Storage) |
| is_active  | BOOLEAN      | DEFAULT true                  | Account status                       |
| created_at | TIMESTAMPTZ  | DEFAULT now()                 | Registration timestamp               |
| updated_at | TIMESTAMPTZ  | DEFAULT now()                 | Last update timestamp                |

## **11.2 user_roles**

| **Column** | **Type**    | **Constraints**           | **Description**        |
| ---------- | ----------- | ------------------------- | ---------------------- |
| id         | UUID        | PK                        | Primary key            |
| user_id    | UUID        | FK → users.id             | Reference to auth user |
| role       | VARCHAR(20) | CHECK IN ('admin','user') | Role assignment        |
| created_at | TIMESTAMPTZ | DEFAULT now()             | When role was assigned |

## **11.3 categories**

| **Column**  | **Type**     | **Constraints**  | **Description**       |
| ----------- | ------------ | ---------------- | --------------------- |
| id          | UUID         | PK               | Primary key           |
| name        | VARCHAR(100) | NOT NULL         | Category name         |
| slug        | VARCHAR(100) | UNIQUE, NOT NULL | URL slug (fruit-cups) |
| description | TEXT         | NULLABLE         | Category description  |
| icon        | VARCHAR(50)  | NULLABLE         | Emoji or icon name    |
| image_url   | TEXT         | NULLABLE         | Category banner image |
| sort_order  | INTEGER      | DEFAULT 0        | Display order         |
| is_active   | BOOLEAN      | DEFAULT true     | Visibility flag       |
| created_at  | TIMESTAMPTZ  | DEFAULT now()    | Creation timestamp    |

## **11.4 products**

| **Column**        | **Type**      | **Constraints**    | **Description**                |
| ----------------- | ------------- | ------------------ | ------------------------------ |
| id                | UUID          | PK                 | Primary key                    |
| category_id       | UUID          | FK → categories.id | Product category               |
| name              | VARCHAR(200)  | NOT NULL           | Product name                   |
| slug              | VARCHAR(200)  | UNIQUE, NOT NULL   | URL slug                       |
| short_description | VARCHAR(300)  | NULLABLE           | Brief product summary          |
| description       | TEXT          | NULLABLE           | Full product description       |
| price             | DECIMAL(10,2) | NOT NULL           | Selling price (INR)            |
| mrp               | DECIMAL(10,2) | NULLABLE           | MRP for strikethrough display  |
| images            | TEXT\[\]      | DEFAULT '{}'       | Array of Supabase Storage URLs |
| is_active         | BOOLEAN       | DEFAULT true       | Whether product is visible     |
| is_bestseller     | BOOLEAN       | DEFAULT false      | Show in Best Sellers section   |
| is_featured       | BOOLEAN       | DEFAULT false      | Show in Featured section       |
| is_deleted        | BOOLEAN       | DEFAULT false      | Soft delete flag               |
| nutritional_info  | JSONB         | NULLABLE           | Calories, protein, carbs, etc. |
| tags              | TEXT\[\]      | NULLABLE           | Search/filter tags             |
| created_at        | TIMESTAMPTZ   | DEFAULT now()      | Creation timestamp             |
| updated_at        | TIMESTAMPTZ   | DEFAULT now()      | Last update timestamp          |

## **11.5 inventory**

| **Column**     | **Type**    | **Constraints**          | **Description**                  |
| -------------- | ----------- | ------------------------ | -------------------------------- |
| id             | UUID        | PK                       | Primary key                      |
| product_id     | UUID        | FK → products.id, UNIQUE | One inventory record per product |
| stock_quantity | INTEGER     | DEFAULT 0                | Current stock count              |
| reorder_level  | INTEGER     | DEFAULT 5                | Alert threshold                  |
| updated_at     | TIMESTAMPTZ | DEFAULT now()            | Last stock update                |

## **11.6 orders**

| **Column**          | **Type**      | **Constraints**             | **Description**                                                      |
| ------------------- | ------------- | --------------------------- | -------------------------------------------------------------------- |
| id                  | UUID          | PK                          | Primary key                                                          |
| order_number        | VARCHAR(20)   | UNIQUE, NOT NULL            | Human-readable order ID (KF-2026-0001)                               |
| user_id             | UUID          | FK → users.id               | Customer reference                                                   |
| status              | VARCHAR(30)   | NOT NULL                    | placed/accepted/preparing/ready/out_for_delivery/delivered/cancelled |
| order_type          | VARCHAR(20)   | NOT NULL                    | delivery or pickup                                                   |
| delivery_address_id | UUID          | FK → addresses.id, NULLABLE | Null for pickup                                                      |
| subtotal            | DECIMAL(10,2) | NOT NULL                    | Items total before discounts                                         |
| discount_amount     | DECIMAL(10,2) | DEFAULT 0                   | Promo code discount                                                  |
| delivery_charge     | DECIMAL(10,2) | DEFAULT 0                   | Delivery fee                                                         |
| total_amount        | DECIMAL(10,2) | NOT NULL                    | Final amount paid                                                    |
| payment_method      | VARCHAR(20)   | NOT NULL                    | cod/razorpay                                                         |
| payment_status      | VARCHAR(20)   | NOT NULL                    | pending/paid/failed/refunded                                         |
| razorpay_order_id   | TEXT          | NULLABLE                    | Razorpay order reference                                             |
| razorpay_payment_id | TEXT          | NULLABLE                    | Razorpay payment reference                                           |
| promo_code          | VARCHAR(30)   | NULLABLE                    | Applied promo code                                                   |
| notes               | TEXT          | NULLABLE                    | Customer special instructions                                        |
| admin_notes         | TEXT          | NULLABLE                    | Internal admin notes                                                 |
| scheduled_at        | TIMESTAMPTZ   | NULLABLE                    | Scheduled delivery time                                              |
| created_at          | TIMESTAMPTZ   | DEFAULT now()               | Order placement time                                                 |
| updated_at          | TIMESTAMPTZ   | DEFAULT now()               | Last status update                                                   |

## **11.7 order_items**

| **Column**    | **Type**      | **Constraints**  | **Description**                   |
| ------------- | ------------- | ---------------- | --------------------------------- |
| id            | UUID          | PK               | Primary key                       |
| order_id      | UUID          | FK → orders.id   | Parent order                      |
| product_id    | UUID          | FK → products.id | Product reference                 |
| product_name  | VARCHAR(200)  | NOT NULL         | Snapshot of name at time of order |
| product_image | TEXT          | NULLABLE         | Snapshot of image URL             |
| quantity      | INTEGER       | NOT NULL         | Quantity ordered                  |
| unit_price    | DECIMAL(10,2) | NOT NULL         | Price per unit at time of order   |
| total_price   | DECIMAL(10,2) | NOT NULL         | unit_price × quantity             |

## **11.8 addresses**

| **Column** | **Type**     | **Constraints** | **Description**            |
| ---------- | ------------ | --------------- | -------------------------- |
| id         | UUID         | PK              | Primary key                |
| user_id    | UUID         | FK → users.id   | Owner of this address      |
| label      | VARCHAR(50)  | NULLABLE        | Home, Work, Other          |
| house_no   | VARCHAR(100) | NOT NULL        | House/Flat/Building number |
| locality   | VARCHAR(200) | NOT NULL        | Street, Colony, Area       |
| landmark   | VARCHAR(200) | NULLABLE        | Near school, etc.          |
| city       | VARCHAR(100) | NOT NULL        | City name                  |
| pincode    | VARCHAR(10)  | NOT NULL        | Postal code                |
| is_default | BOOLEAN      | DEFAULT false   | Auto-selected at checkout  |
| created_at | TIMESTAMPTZ  | DEFAULT now()   | Creation timestamp         |

## **11.9 reviews**

| **Column**  | **Type**     | **Constraints**              | **Description**              |
| ----------- | ------------ | ---------------------------- | ---------------------------- |
| id          | UUID         | PK                           | Primary key                  |
| product_id  | UUID         | FK → products.id             | Reviewed product             |
| user_id     | UUID         | FK → users.id                | Reviewer                     |
| rating      | INTEGER      | CHECK rating BETWEEN 1 AND 5 | Star rating                  |
| title       | VARCHAR(200) | NULLABLE                     | Review headline              |
| body        | TEXT         | NULLABLE                     | Detailed review              |
| admin_reply | TEXT         | NULLABLE                     | Admin response to review     |
| is_approved | BOOLEAN      | DEFAULT false                | Moderation flag              |
| is_featured | BOOLEAN      | DEFAULT false                | Show in testimonials section |
| created_at  | TIMESTAMPTZ  | DEFAULT now()                | Submission timestamp         |

## **11.10 homepage_content**

| **Column** | **Type**    | **Constraints** | **Description**                        |
| ---------- | ----------- | --------------- | -------------------------------------- |
| id         | UUID        | PK              | Primary key                            |
| section    | VARCHAR(50) | NOT NULL        | hero/banner/why_us/how_it_works/etc.   |
| content    | JSONB       | NOT NULL        | Flexible JSON content for each section |
| updated_at | TIMESTAMPTZ | DEFAULT now()   | Last edited timestamp                  |
| updated_by | UUID        | FK → users.id   | Which admin made changes               |

## **11.11 offers**

| **Column**       | **Type**      | **Constraints** | **Description**                |
| ---------------- | ------------- | --------------- | ------------------------------ |
| id               | UUID          | PK              | Primary key                    |
| title            | VARCHAR(200)  | NOT NULL        | Offer headline                 |
| description      | TEXT          | NULLABLE        | Offer details                  |
| discount_percent | DECIMAL(5,2)  | NULLABLE        | Percentage discount            |
| discount_amount  | DECIMAL(10,2) | NULLABLE        | Fixed discount                 |
| promo_code       | VARCHAR(30)   | NULLABLE        | Code to apply at checkout      |
| image_url        | TEXT          | NULLABLE        | Offer banner image             |
| link             | TEXT          | NULLABLE        | CTA link (product or category) |
| expires_at       | TIMESTAMPTZ   | NULLABLE        | Offer expiry                   |
| is_active        | BOOLEAN       | DEFAULT true    | Visibility flag                |
| created_at       | TIMESTAMPTZ   | DEFAULT now()   | Creation timestamp             |

## **11.12 Table Relationships Summary**

- users → orders (1:Many): One user can have many orders
- users → addresses (1:Many): One user can have multiple saved addresses
- users → reviews (1:Many): One user can write multiple reviews
- categories → products (1:Many): One category contains many products
- products → inventory (1:1): Each product has one inventory record
- products → reviews (1:Many): One product can have many reviews
- orders → order_items (1:Many): One order contains multiple line items
- orders → addresses (Many:1): Many orders can share an address
- products → order_items (1:Many): One product appears in many order_items

**12\. PAYMENT ARCHITECTURE**

## **12.1 Supported Payment Methods**

- Cash on Delivery (COD) - Available for all orders
- UPI (Google Pay, PhonePe, Paytm, BHIM) - via Razorpay
- Debit / Credit Cards - via Razorpay
- Net Banking - via Razorpay
- Razorpay Wallets - via Razorpay

## **12.2 Razorpay Integration Flow**

- Customer clicks 'Pay via Razorpay' on checkout
- Backend creates a Razorpay Order via API (POST /v1/orders) with amount, currency=INR
- Frontend opens Razorpay checkout modal with order_id
- Customer completes payment in Razorpay modal
- Razorpay triggers webhook to /api/razorpay/webhook (verify signature)
- On success: update orders.payment_status = 'paid', orders.razorpay_payment_id
- Send order confirmation via WhatsApp / Email

## **12.3 COD Flow**

- Customer selects COD and places order
- Order created with payment_status = 'pending'
- Admin confirms order and payment is collected on delivery
- Admin marks payment_status = 'paid' after delivery

**13\. SEO & PERFORMANCE**

## **13.1 SEO Implementation**

- Next.js generateMetadata() for all pages: title, description, keywords
- Open Graph tags: og:title, og:description, og:image, og:url for social sharing
- Twitter Card meta tags
- JSON-LD structured data: LocalBusiness, FoodEstablishment, Product schemas
- Semantic HTML: &lt;h1&gt; only once per page, proper heading hierarchy
- XML Sitemap: auto-generated at /sitemap.xml using next-sitemap
- robots.txt: configured to allow all crawlers, disallow /admin
- Canonical URLs on all pages
- Product pages: Rich snippets with Price, Availability, Rating markup

## **13.2 Performance**

- Lighthouse target: ≥90 Performance, ≥90 Accessibility, ≥90 Best Practices, ≥90 SEO
- Images: Next.js &lt;Image&gt; with WebP conversion, lazy loading, srcset for responsive sizes
- Hero video: preload metadata only, play on viewport entry, compressed MP4
- Fonts: Google Fonts with display=swap, preconnect hint
- Code splitting: Dynamic imports for admin panel, cart drawer, modals
- Supabase queries: Indexed on frequently queried columns (category_id, is_active, is_bestseller)
- ISR (Incremental Static Regeneration): Product pages revalidate every 60 seconds
- Edge caching on Vercel for static assets

## **13.3 PWA Configuration**

- next-pwa with Workbox: Service worker for offline caching
- manifest.json: name, short_name, icons (192×192, 512×512), theme_color (#2ECC71), background_color (#FFF8E1)
- Install prompt: Custom 'Add to Home Screen' banner with 2-day defer
- Offline page: Friendly 'You're offline - check your connection' screen
- Future: Push notifications for order status updates

**14\. SECURITY**

## **14.1 Row Level Security (RLS) - Supabase**

- users table: Users can only read/update their own row
- orders table: Users can only read orders where user_id = auth.uid()
- addresses table: Users can only CRUD their own addresses
- reviews table: Users can insert reviews; read approved reviews only
- Admin operations bypass RLS using service_role key (server-side only, never exposed to client)

## **14.2 API Security**

- All Next.js API routes validate session token from cookie
- Admin routes additionally check user_roles.role = 'admin'
- Razorpay webhook validates HMAC signature before processing
- Rate limiting on auth endpoints: max 10 requests/minute per IP
- Input sanitization on all user-facing forms using Zod schema validation
- SQL injection protection: Supabase parameterized queries only

## **14.3 Environment Variables**

- NEXT_PUBLIC_SUPABASE_URL - Supabase project URL
- NEXT_PUBLIC_SUPABASE_ANON_KEY - Public anon key (safe to expose)
- SUPABASE_SERVICE_ROLE_KEY - Server-only, never in client code
- RAZORPAY_KEY_ID - Public key for frontend checkout modal
- RAZORPAY_KEY_SECRET - Server-only for signature verification
- RAZORPAY_WEBHOOK_SECRET - For webhook signature validation
- NEXT_PUBLIC_WHATSAPP_NUMBER - Brand WhatsApp number

**15\. SCALABILITY PLAN**

## **Phase 1 - MVP (Month 1-2)**

- Core website: Homepage, Menu, Product pages
- Basic ordering: Cart, Checkout (COD only), Order confirmation
- Phone number login for users, Email login for admin
- Admin panel: Product management, Order management, basic dashboard
- Deployment on Vercel, DB on Supabase free tier

## **Phase 2 - Growth (Month 3-4)**

- Razorpay UPI/Card payments integration
- User dashboard: Order history, saved addresses, profile
- Reviews and ratings system
- Homepage content management from admin
- Gallery and testimonials sections live
- PWA installation support

## **Phase 3 - Scale (Month 5-6)**

- Promo codes and offers management system
- Inventory management with stock alerts
- WhatsApp order notification system (using WhatsApp Business API)
- Push notifications for order status updates
- Analytics dashboard in admin (charts, revenue reports)
- Customer segmentation and marketing features

## **Phase 4 - Expansion (Month 7+)**

- Multi-location / delivery zone support
- Subscription plans (weekly fruit box, monthly smoothie pack)
- Loyalty points / rewards system
- Referral program
- Native mobile apps (React Native or PWA-only)
- Bulk/corporate orders portal

**16\. PROJECT FOLDER STRUCTURE**

Recommended Next.js App Router folder structure:

**kathua-fresh/**

├── app/

│ ├── (public)/

│ │ ├── page.tsx # Homepage

│ │ ├── menu/page.tsx # Product listing

│ │ ├── product/\[slug\]/page.tsx

│ │ ├── cart/page.tsx

│ │ ├── checkout/page.tsx

│ │ ├── about/page.tsx

│ │ └── contact/page.tsx

│ ├── (auth)/

│ │ └── login/page.tsx

│ ├── (dashboard)/profile/

│ │ ├── page.tsx # Profile

│ │ ├── orders/page.tsx

│ │ └── addresses/page.tsx

│ ├── admin/

│ │ ├── login/page.tsx

│ │ ├── dashboard/page.tsx

│ │ ├── products/page.tsx

│ │ ├── categories/page.tsx

│ │ ├── orders/page.tsx

│ │ ├── customers/page.tsx

│ │ ├── reviews/page.tsx

│ │ ├── homepage/page.tsx

│ │ └── inventory/page.tsx

│ ├── api/

│ │ ├── auth/route.ts

│ │ ├── products/route.ts

│ │ ├── orders/route.ts

│ │ └── razorpay/webhook/route.ts

│ ├── layout.tsx # Root layout

│ └── globals.css

├── components/

│ ├── ui/ # Base components

│ ├── homepage/ # Section components

│ ├── product/ # Product components

│ ├── cart/ # Cart components

│ ├── admin/ # Admin components

│ └── shared/ # Navbar, Footer, etc.

├── lib/

│ ├── supabase/ # Supabase clients

│ ├── store/ # Zustand stores

│ └── utils/ # Helper functions

├── middleware.ts # Auth route protection

├── public/

│ ├── videos/hero.mp4

│ ├── icons/

│ └── manifest.json

└── next.config.js

**17\. APPENDIX & FINAL NOTES**

## **17.1 Key Brand Guidelines for Developers**

- Always use the brand logo as provided - 'KATHUA' in bold black, 'Fresh' in cursive green
- Primary green must be #2ECC71 in marketing contexts, #16A34A for text/buttons (higher contrast)
- Every page must feel premium - no low-quality images, no cluttered layouts
- Mobile experience is the primary experience - test on 375px width first
- WhatsApp is a primary customer support channel - make it always accessible
- Fresh food context: show preparation dates, freshness badges, hygiene certifications prominently

## **17.2 Development Priorities**

- Authentication system (Phone + Admin Email)
- Product database + listing page
- Cart and Checkout flow (COD first)
- Homepage with all sections
- Admin panel - Products + Orders
- Razorpay payment integration
- User dashboard
- SEO + PWA
- Full admin homepage CMS
- Analytics and reports

## **17.3 Glossary**

| **PRD**  | Product Requirements Document                             |
| -------- | --------------------------------------------------------- |
| **BaaS** | Backend as a Service (Supabase)                           |
| **ISR**  | Incremental Static Regeneration (Next.js)                 |
| **RLS**  | Row Level Security (Supabase/PostgreSQL)                  |
| **FAB**  | Floating Action Button (WhatsApp button)                  |
| **COD**  | Cash on Delivery                                          |
| **UPI**  | Unified Payments Interface (India)                        |
| **PWA**  | Progressive Web App                                       |
| **CTA**  | Call to Action (button/link)                              |
| **CRUD** | Create, Read, Update, Delete                              |
| **JWT**  | JSON Web Token (auth session)                             |
| **slug** | URL-friendly version of a name (e.g., 'watermelon-juice') |

**🥭 KATHUA FRESH 🍊**

Eat Healthy | Live Fresh

This PRD is confidential and intended solely for the Kathua Fresh development team.

© 2026 Kathua Fresh. All rights reserved.