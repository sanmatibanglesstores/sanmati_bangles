# Avani Jewellers & Sanmati Bangle Stores — Full-Stack E-Commerce

**Address:** 75, Shubham Palace, Indore (M.P.)  
**Contact:** Rohit Jain (9424565963), Dhirendra Jain (9407120329)  
**Tagline:** *Wholesale & retail sellers of guaranteed jewellery and bangles*

A mobile-first, production-ready MERN e-commerce storefront and admin panel built for **Gota Chandi** jewellery, Payal, Bichhiya, Chudi/Bangles (with sub-categories), Necklace, Jhumki, and bridal accessories, with **All-India Parcel Delivery** and **Cash on Delivery (COD)**.

---

## 1. Tech Stack

- **Frontend:** React (Vite), React Router v6, Tailwind CSS, Axios, Framer Motion, React Hot Toast, Swiper.js, Lucide Icons
- **Backend:** Node.js, Express.js, MongoDB + Mongoose, JWT + bcrypt, Multer + Cloudinary, express-validator, helmet, cors, express-rate-limit, express-mongo-sanitize
- **Payments:** Cash on Delivery (COD) active by default; `UPI` reserved in `paymentService.js` & `Settings.upiEnabled` (shows **"UPI / Online Payment – Coming Soon"** until enabled).

---

## 2. Environment Variables

### Backend (`backend/.env`)
Copy `backend/.env.example` to `backend/.env`:
```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb+srv://<username>:<password>@cluster0.mongodb.net/avani_jewellers?retryWrites=true&w=majority
JWT_SECRET=replace_with_a_long_random_secret_key
JWT_EXPIRES_IN=30d
CLIENT_URL=http://localhost:5173

CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

ADMIN_NAME=Rohit Jain
ADMIN_PHONE=9424565963
ADMIN_EMAIL=admin@avanijewellers.in
ADMIN_PASSWORD=Admin@12345
```

### Frontend (`frontend/.env`)
Copy `frontend/.env.example` to `frontend/.env`:
```env
VITE_API_URL=http://localhost:5000/api
```

---

## 3. Local Setup & Running

### 1) Install dependencies
```bash
cd backend && npm install
cd ../frontend && npm install
```

### 2) Seed Admin User, Categories & Sample Products
```bash
cd backend
npm run seed
```
This creates:
- Admin account (using `ADMIN_PHONE` & `ADMIN_PASSWORD` from `.env`)
- Categories: `Payal`, `Bichhiya`, `Chudi / Bangles` (with sub-categories `Glass Bangles`, `Metal Bangles`, `Lac Bangles`, `Kada`, `Bridal Sets`), `Clutchers`, `Bracelet`, `Bindi`, `Jhumki`, `Necklace`, `Taaps`, `Kaan Chain`, `Anguthi`
- Sample Gota Chandi products & default Shop Settings

### 3) Run Backend & Frontend
```bash
# Terminal 1 (Backend)
cd backend
npm run dev

# Terminal 2 (Frontend)
cd frontend
npm run dev
```
- Storefront: `http://localhost:5173`
- Admin Panel: `http://localhost:5173/admin/login`

---

## 4. Deployment Guide

1. **MongoDB Atlas:** Create a free M0 cluster, allow network access (`0.0.0.0/0` for Render), and copy the connection string into `MONGO_URI`.
2. **Cloudinary:** Create a free account and copy `Cloud Name`, `API Key`, and `API Secret` into `backend/.env`.
3. **Backend on Render:**
   - Create a **Web Service** pointing to the `backend` root directory.
   - Build command: `npm install`
   - Start command: `npm start`
   - Add all `backend/.env` variables in Render's Environment tab (set `CLIENT_URL` to your Vercel URL).
   - Run `npm run seed` once via Render Shell.
4. **Frontend on Vercel:**
   - Import the repo in Vercel and set Root Directory to `frontend`.
   - Framework Preset: `Vite` (`npm run build`, output `dist`).
   - Add `VITE_API_URL=https://your-render-backend.onrender.com/api`.

---

## 5. API Endpoints Reference

All responses follow: `{ "success": true|false, "message": "...", "data": { ... } }`

### Auth (`/api/auth`)
| Method | Route | Auth | Description |
|---|---|---|---|
| `POST` | `/api/auth/register` | Public | Register customer (`{ name, phone, email?, password }`) |
| `POST` | `/api/auth/login` | Public | Login with phone + password (`{ phone, password }`) |
| `GET` | `/api/auth/me` | Bearer | Get current user profile |

**Sample Login Request:**
```json
{ "phone": "9424565963", "password": "Admin@12345" }
```
**Sample Response:**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": { "_id": "...", "name": "Rohit Jain", "phone": "9424565963", "role": "admin" },
    "token": "eyJhbGciOiJIUzI1NiIs..."
  }
}
```

### User & Addresses (`/api/users`)
| Method | Route | Auth | Description |
|---|---|---|---|
| `PUT` | `/api/users/profile` | Bearer | Update name/email |
| `POST` | `/api/users/addresses` | Bearer | Add Indian delivery address |
| `PUT` | `/api/users/addresses/:addressId` | Bearer | Update address |
| `DELETE` | `/api/users/addresses/:addressId` | Bearer | Delete address |

### Categories (`/api/categories`)
| Method | Route | Auth | Description |
|---|---|---|---|
| `GET` | `/api/categories` | Public | List categories (`?includeInactive=true` for admin) |
| `GET` | `/api/categories/:slug` | Public | Get category + sub-categories |
| `POST` | `/api/categories` | Admin | Create category (`multipart/form-data`) |
| `PUT` | `/api/categories/:id` | Admin | Update category |
| `DELETE` | `/api/categories/:id` | Admin | Delete category |

### Products (`/api/products`)
| Method | Route | Auth | Description |
|---|---|---|---|
| `GET` | `/api/products` | Public | List products (`page`, `limit`, `category`, `subCategory`, `search`, `minPrice`, `maxPrice`, `sort`, `featured`) |
| `GET` | `/api/products/:idOrSlug` | Public | Single product detail + related products |
| `POST` | `/api/products` | Admin | Create product with up to 8 images (`multipart/form-data`) |
| `PUT` | `/api/products/:id` | Admin | Update product |
| `DELETE` | `/api/products/:id` | Admin | Delete product & Cloudinary images |

### Cart (`/api/cart`)
| Method | Route | Auth | Description |
|---|---|---|---|
| `GET` | `/api/cart` | Bearer | Get user cart |
| `POST` | `/api/cart` | Bearer | Add item (`{ productId, variantId?, quantity }`) |
| `POST` | `/api/cart/merge` | Bearer | Merge guest `localStorage` cart on login |
| `PUT` | `/api/cart/:itemId` | Bearer | Update item quantity |
| `DELETE` | `/api/cart/:itemId` | Bearer | Remove item |
| `DELETE` | `/api/cart` | Bearer | Clear cart |

### Orders (`/api/orders`)
| Method | Route | Auth | Description |
|---|---|---|---|
| `POST` | `/api/orders` | Bearer | Place COD order (deducts stock) |
| `GET` | `/api/orders/my-orders` | Bearer | List logged-in customer orders |
| `GET` | `/api/orders/:id` | Bearer | Get single order (owner or admin) |

**Sample Place Order Request:**
```json
{
  "paymentMethod": "COD",
  "shippingAddress": {
    "name": "Sunita Patidar",
    "phone": "9876543210",
    "house": "14, Shastri Nagar",
    "street": "Freeganj Road",
    "city": "Ujjain",
    "state": "Madhya Pradesh",
    "pincode": "456010"
  }
}
```

### Admin & Settings (`/api/admin`, `/api/settings`)
| Method | Route | Auth | Description |
|---|---|---|---|
| `GET` | `/api/admin/dashboard` | Admin | Today's orders, pending count, revenue, COD pending, low-stock items |
| `GET` | `/api/admin/orders` | Admin | Filter orders by `status`, `state`, `search`, `startDate`, `endDate` |
| `PUT` | `/api/admin/orders/:id/status` | Admin | Update status (`Confirmed`/`Packed`/`Shipped`/`Delivered`/`Cancelled`/`Returned`), courier & tracking |
| `PUT` | `/api/admin/orders/:id/cod-collected` | Admin | Mark COD cash as collected |
| `GET` | `/api/admin/customers` | Admin | List customers with order count & total spent |
| `GET` | `/api/settings` | Public | Get shop info, shipping rules, COD/UPI flags |
| `PUT` | `/api/settings` | Admin | Update shop settings |
