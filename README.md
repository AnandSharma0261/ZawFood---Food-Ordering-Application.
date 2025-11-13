# ZawFood - Food Ordering Application

This is a simple food ordering app where people can browse restaurants, check menus, and place orders. The project has two main parts - a backend server and a frontend website.

## Server Setup

### Backend Server
- **Port**: 5000
- **What it does**: Handles all the data - users, restaurants, orders, payments

### Frontend Server
- **Port**: 3000
- **What it does**: The website interface that users see and interact with

## How to Start the Servers

### Starting Backend Server

First, go to the backend folder:
```
cd backend
```

Then run:
```
npm start
```

If you want to run it in development mode (auto-restarts on changes):
```
npm run dev
```

### Starting Frontend Server

Open a new terminal, go to the frontend folder:
```
cd frontend
```

Then run:
```
npm start
```

The website will automatically open in your browser at http://localhost:3000

## APIs Available

We have **4 main API groups** with a total of **16 endpoints**:

### 1. Authentication APIs (3 endpoints)
- Register new user
- Login existing user
- Get logged in user details

### 2. Restaurant APIs (4 endpoints)
- View all restaurants
- View single restaurant details
- View restaurant menu
- Create new restaurant

### 3. Order APIs (4 endpoints)
- View all orders
- View single order details
- Place new order
- Cancel order
- Update order status

### 4. Payment APIs (4 endpoints)
- View all payment methods
- Add new payment method
- Update payment method
- Delete payment method

### Health Check (1 endpoint)
- Check if the server is running properly

## User Access Levels

The app has 3 types of users with different permissions:

### ADMIN (Full Access)
- Can do everything in the system
- Create restaurants
- Manage all orders (view, cancel, update status)
- Manage payment methods (add, update, delete)
- View all data

### MANAGER (Medium Access)
- Can view restaurants and menus
- Can place orders
- Can cancel orders
- Can update order status
- Cannot create restaurants
- Cannot manage payment methods

### MEMBER (Basic Access)
- Can view restaurants and menus
- Can place orders
- Can view their own orders
- Cannot cancel orders
- Cannot update order status
- Cannot create restaurants
- Cannot manage payment methods

## Important Notes

- Both servers need to be running for the app to work properly
- The backend must start first before the frontend
- Make sure you have all dependencies installed (run `npm install` in both folders)
- The backend uses MongoDB database - make sure it's configured properly


<img width="1909" height="977" alt="image" src="https://github.com/user-attachments/assets/98c70518-dcee-4a1e-938e-32e5d812d24c" />
