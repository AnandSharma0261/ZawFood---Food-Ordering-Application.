const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('../models/User');
const Restaurant = require('../models/Restaurant');
const Order = require('../models/Order');

// Load env vars
dotenv.config();

// Connect to database
mongoose.connect(process.env.MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

const seedData = async () => {
  try {
    // Clear existing data
    await User.deleteMany();
    await Restaurant.deleteMany();
    await Order.deleteMany();

    console.log('🗑️  Cleared existing data');

    // Create users
    const users = await User.create([
      {
        name: 'Nick Fury',
        email: 'nick.fury@zawfood.com',
        password: 'password123',
        role: 'ADMIN',
        location: 'India',
        paymentMethods: [
          {
            type: 'credit_card',
            details: {
              cardNumber: '**** **** **** 1234',
              cardHolderName: 'Nick Fury',
              expiryDate: '12/25'
            },
            isDefault: true
          }
        ]
      },
      {
        name: 'Captain Marvel',
        email: 'captain.marvel@zawfood.com',
        password: 'password123',
        role: 'MANAGER',
        location: 'India',
        paymentMethods: [
          {
            type: 'debit_card',
            details: {
              cardNumber: '**** **** **** 5678',
              cardHolderName: 'Captain Marvel',
              expiryDate: '06/26'
            },
            isDefault: true
          }
        ]
      },
      {
        name: 'Captain America',
        email: 'captain.america@zawfood.com',
        password: 'password123',
        role: 'MANAGER',
        location: 'America',
        paymentMethods: [
          {
            type: 'credit_card',
            details: {
              cardNumber: '**** **** **** 9012',
              cardHolderName: 'Captain America',
              expiryDate: '03/27'
            },
            isDefault: true
          }
        ]
      },
      {
        name: 'Thanos',
        email: 'thanos@zawfood.com',
        password: 'password123',
        role: 'MEMBER',
        location: 'India',
        paymentMethods: [
          {
            type: 'upi',
            details: {
              upiId: 'thanos@paytm'
            },
            isDefault: true
          }
        ]
      },
      {
        name: 'Thor',
        email: 'thor@zawfood.com',
        password: 'password123',
        role: 'MEMBER',
        location: 'India',
        paymentMethods: [
          {
            type: 'wallet',
            details: {
              walletId: 'thor_wallet_123'
            },
            isDefault: true
          }
        ]
      },
      {
        name: 'Travis',
        email: 'travis@zawfood.com',
        password: 'password123',
        role: 'MEMBER',
        location: 'America',
        paymentMethods: [
          {
            type: 'credit_card',
            details: {
              cardNumber: '**** **** **** 3456',
              cardHolderName: 'Travis',
              expiryDate: '09/25'
            },
            isDefault: true
          }
        ]
      }
    ]);

    console.log('✅ Users created');

    // Create restaurants for India
    const indiaRestaurants = await Restaurant.create([
      {
        name: 'Taj Mahal Palace Restaurant',
        location: 'India',
        address: 'Connaught Place, New Delhi, India',
        cuisine: ['Indian', 'Mughlai', 'North Indian'],
        rating: 4.5,
        menu: [
          {
            name: 'Butter Chicken',
            description: 'Creamy tomato-based curry with tender chicken pieces',
            price: 350,
            category: 'main_course',
            isVegetarian: false,
            isAvailable: true
          },
          {
            name: 'Paneer Tikka Masala',
            description: 'Grilled cottage cheese in spicy tomato gravy',
            price: 280,
            category: 'main_course',
            isVegetarian: true,
            isAvailable: true
          },
          {
            name: 'Dal Makhani',
            description: 'Creamy black lentils cooked overnight',
            price: 220,
            category: 'main_course',
            isVegetarian: true,
            isAvailable: true
          },
          {
            name: 'Garlic Naan',
            description: 'Soft leavened bread with garlic and butter',
            price: 60,
            category: 'appetizer',
            isVegetarian: true,
            isAvailable: true
          },
          {
            name: 'Gulab Jamun',
            description: 'Sweet milk-solid dumplings in sugar syrup',
            price: 120,
            category: 'dessert',
            isVegetarian: true,
            isAvailable: true
          },
          {
            name: 'Mango Lassi',
            description: 'Refreshing yogurt-based mango drink',
            price: 100,
            category: 'beverage',
            isVegetarian: true,
            isAvailable: true
          }
        ]
      },
      {
        name: 'South Spice Kitchen',
        location: 'India',
        address: 'Brigade Road, Bangalore, India',
        cuisine: ['South Indian', 'Kerala', 'Tamil'],
        rating: 4.3,
        menu: [
          {
            name: 'Masala Dosa',
            description: 'Crispy rice crepe with spiced potato filling',
            price: 150,
            category: 'main_course',
            isVegetarian: true,
            isAvailable: true
          },
          {
            name: 'Idli Sambar',
            description: 'Steamed rice cakes with lentil soup',
            price: 120,
            category: 'main_course',
            isVegetarian: true,
            isAvailable: true
          },
          {
            name: 'Chicken Chettinad',
            description: 'Spicy chicken curry from Chettinad region',
            price: 320,
            category: 'main_course',
            isVegetarian: false,
            isAvailable: true
          },
          {
            name: 'Vada',
            description: 'Crispy lentil fritters',
            price: 80,
            category: 'snack',
            isVegetarian: true,
            isAvailable: true
          },
          {
            name: 'Payasam',
            description: 'Traditional rice pudding with nuts',
            price: 100,
            category: 'dessert',
            isVegetarian: true,
            isAvailable: true
          },
          {
            name: 'Filter Coffee',
            description: 'Traditional South Indian filter coffee',
            price: 60,
            category: 'beverage',
            isVegetarian: true,
            isAvailable: true
          }
        ]
      },
      {
        name: 'Mumbai Street Food',
        location: 'India',
        address: 'Colaba Causeway, Mumbai, India',
        cuisine: ['Street Food', 'Chaat', 'Fast Food'],
        rating: 4.2,
        menu: [
          {
            name: 'Pav Bhaji',
            description: 'Spiced mashed vegetables with butter-toasted bread',
            price: 180,
            category: 'main_course',
            isVegetarian: true,
            isAvailable: true
          },
          {
            name: 'Vada Pav',
            description: 'Spiced potato fritter in a bread bun',
            price: 50,
            category: 'snack',
            isVegetarian: true,
            isAvailable: true
          },
          {
            name: 'Pani Puri',
            description: 'Crispy hollow puris filled with tangy water',
            price: 80,
            category: 'snack',
            isVegetarian: true,
            isAvailable: true
          },
          {
            name: 'Bhel Puri',
            description: 'Puffed rice with vegetables and tangy sauces',
            price: 90,
            category: 'snack',
            isVegetarian: true,
            isAvailable: true
          },
          {
            name: 'Kulfi',
            description: 'Traditional Indian ice cream',
            price: 80,
            category: 'dessert',
            isVegetarian: true,
            isAvailable: true
          }
        ]
      }
    ]);

    console.log('✅ India restaurants created');

    // Create restaurants for America
    const americaRestaurants = await Restaurant.create([
      {
        name: 'American Burger House',
        location: 'America',
        address: '5th Avenue, New York, USA',
        cuisine: ['American', 'Burgers', 'Fast Food'],
        rating: 4.4,
        menu: [
          {
            name: 'Classic Cheeseburger',
            description: 'Juicy beef patty with cheddar cheese and fresh vegetables',
            price: 12.99,
            category: 'main_course',
            isVegetarian: false,
            isAvailable: true
          },
          {
            name: 'Veggie Burger',
            description: 'Plant-based patty with avocado and special sauce',
            price: 11.99,
            category: 'main_course',
            isVegetarian: true,
            isAvailable: true
          },
          {
            name: 'BBQ Chicken Burger',
            description: 'Grilled chicken with BBQ sauce and onion rings',
            price: 13.99,
            category: 'main_course',
            isVegetarian: false,
            isAvailable: true
          },
          {
            name: 'French Fries',
            description: 'Crispy golden fries with seasoning',
            price: 4.99,
            category: 'snack',
            isVegetarian: true,
            isAvailable: true
          },
          {
            name: 'Chocolate Milkshake',
            description: 'Rich chocolate shake with whipped cream',
            price: 5.99,
            category: 'beverage',
            isVegetarian: true,
            isAvailable: true
          },
          {
            name: 'Apple Pie',
            description: 'Classic American apple pie with vanilla ice cream',
            price: 6.99,
            category: 'dessert',
            isVegetarian: true,
            isAvailable: true
          }
        ]
      },
      {
        name: 'Italian Bistro NYC',
        location: 'America',
        address: 'Little Italy, Manhattan, USA',
        cuisine: ['Italian', 'Pasta', 'Pizza'],
        rating: 4.6,
        menu: [
          {
            name: 'Margherita Pizza',
            description: 'Classic pizza with tomato, mozzarella, and basil',
            price: 14.99,
            category: 'main_course',
            isVegetarian: true,
            isAvailable: true
          },
          {
            name: 'Pepperoni Pizza',
            description: 'Pizza topped with spicy pepperoni',
            price: 16.99,
            category: 'main_course',
            isVegetarian: false,
            isAvailable: true
          },
          {
            name: 'Spaghetti Carbonara',
            description: 'Pasta with creamy egg sauce and bacon',
            price: 15.99,
            category: 'main_course',
            isVegetarian: false,
            isAvailable: true
          },
          {
            name: 'Garlic Bread',
            description: 'Toasted bread with garlic butter and herbs',
            price: 5.99,
            category: 'appetizer',
            isVegetarian: true,
            isAvailable: true
          },
          {
            name: 'Tiramisu',
            description: 'Classic Italian coffee-flavored dessert',
            price: 7.99,
            category: 'dessert',
            isVegetarian: true,
            isAvailable: true
          },
          {
            name: 'Italian Soda',
            description: 'Sparkling flavored soda',
            price: 3.99,
            category: 'beverage',
            isVegetarian: true,
            isAvailable: true
          }
        ]
      },
      {
        name: 'Texas Steakhouse',
        location: 'America',
        address: 'Downtown Dallas, Texas, USA',
        cuisine: ['American', 'Steakhouse', 'BBQ'],
        rating: 4.7,
        menu: [
          {
            name: 'Ribeye Steak',
            description: 'Premium ribeye steak grilled to perfection',
            price: 29.99,
            category: 'main_course',
            isVegetarian: false,
            isAvailable: true
          },
          {
            name: 'BBQ Ribs',
            description: 'Tender pork ribs with smoky BBQ sauce',
            price: 24.99,
            category: 'main_course',
            isVegetarian: false,
            isAvailable: true
          },
          {
            name: 'Grilled Chicken',
            description: 'Marinated chicken breast with herbs',
            price: 18.99,
            category: 'main_course',
            isVegetarian: false,
            isAvailable: true
          },
          {
            name: 'Loaded Potato Skins',
            description: 'Crispy potato skins with cheese and bacon',
            price: 8.99,
            category: 'appetizer',
            isVegetarian: false,
            isAvailable: true
          },
          {
            name: 'Cheesecake',
            description: 'New York style cheesecake with berry compote',
            price: 8.99,
            category: 'dessert',
            isVegetarian: true,
            isAvailable: true
          },
          {
            name: 'Iced Tea',
            description: 'Freshly brewed sweet tea',
            price: 2.99,
            category: 'beverage',
            isVegetarian: true,
            isAvailable: true
          }
        ]
      }
    ]);

    console.log('✅ America restaurants created');

    // Create some sample orders
    const sampleOrders = [
      {
        user: users.find(u => u.email === 'thanos@zawfood.com')._id,
        restaurant: indiaRestaurants[0]._id,
        items: [
          {
            menuItem: {
              name: 'Butter Chicken',
              price: 350,
              category: 'main_course'
            },
            quantity: 2,
            price: 700
          },
          {
            menuItem: {
              name: 'Garlic Naan',
              price: 60,
              category: 'appetizer'
            },
            quantity: 3,
            price: 180
          }
        ],
        totalAmount: 880,
        status: 'delivered',
        paymentMethod: {
          type: 'upi',
          details: { upiId: 'thanos@paytm' }
        },
        paymentStatus: 'completed',
        location: 'India',
        deliveryAddress: 'Avengers Tower, Mumbai, India'
      },
      {
        user: users.find(u => u.email === 'travis@zawfood.com')._id,
        restaurant: americaRestaurants[0]._id,
        items: [
          {
            menuItem: {
              name: 'Classic Cheeseburger',
              price: 12.99,
              category: 'main_course'
            },
            quantity: 1,
            price: 12.99
          },
          {
            menuItem: {
              name: 'French Fries',
              price: 4.99,
              category: 'snack'
            },
            quantity: 1,
            price: 4.99
          }
        ],
        totalAmount: 17.98,
        status: 'confirmed',
        paymentMethod: {
          type: 'credit_card',
          details: {
            cardNumber: '**** **** **** 3456',
            cardHolderName: 'Travis'
          }
        },
        paymentStatus: 'completed',
        location: 'America',
        deliveryAddress: '123 Brooklyn Street, New York, USA'
      }
    ];

    await Order.create(sampleOrders);

    console.log('✅ Sample orders created');

    console.log('\n📊 Database seeded successfully!\n');
    console.log('👥 Users created:');
    console.log('   • Nick Fury (ADMIN, India) - nick.fury@zawfood.com');
    console.log('   • Captain Marvel (MANAGER, India) - captain.marvel@zawfood.com');
    console.log('   • Captain America (MANAGER, America) - captain.america@zawfood.com');
    console.log('   • Thanos (MEMBER, India) - thanos@zawfood.com');
    console.log('   • Thor (MEMBER, India) - thor@zawfood.com');
    console.log('   • Travis (MEMBER, America) - travis@zawfood.com');
    console.log('\n🔑 Password for all users: password123\n');
    console.log(`🏪 Restaurants created: ${indiaRestaurants.length + americaRestaurants.length}`);
    console.log(`   • India: ${indiaRestaurants.length}`);
    console.log(`   • America: ${americaRestaurants.length}\n`);

    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
};

seedData();
