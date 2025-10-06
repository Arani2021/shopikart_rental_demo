const mongoose = require('mongoose');
const dotenv = require('dotenv');
const RentalProduct = require('./models/rental');
const User = require('./models/User');

dotenv.config();

const seedRentals = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB Connected');

    // Find or create an admin user
    let adminUser = await User.findOne({ isAdmin: true });
    
    if (!adminUser) {
      console.log('No admin user found. Creating one...');
      adminUser = await User.create({
        name: 'Admin',
        email: 'admin@shopikart.com',
        password: 'admin123',
        isAdmin: true
      });
      console.log('Admin user created');
    }

    // Clear existing rental products
    await RentalProduct.deleteMany();
    console.log('Cleared existing rental products');

    // Sample rental products
    const sampleRentals = [
      {
        title: 'Luxury Bungalow - Bhubaneswar',
        description: 'Beautiful 4BHK bungalow with modern amenities including swimming pool, garden, and 24/7 security.',
        category: 'bungalow',
        images: [
          'https://images.unsplash.com/photo-1580587771525-78b9dba3b914?w=800'
        ],
        pricePerDay: 5000,
        location: 'Chandrasekharpur, Bhubaneswar',
        availability: true,
        specifications: {
          bedrooms: 4,
          bathrooms: 3,
          area: '3000 sq ft',
          features: ['Swimming Pool', 'Garden', 'Parking', 'Security', 'WiFi']
        },
        owner: adminUser._id
      },
      {
        title: 'Modern 3BHK Apartment',
        description: 'Spacious apartment in prime location with elevator, parking, and security.',
        category: 'apartment',
        images: [
          'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800'
        ],
        pricePerDay: 2500,
        location: 'Patia, Bhubaneswar',
        availability: true,
        specifications: {
          bedrooms: 3,
          bathrooms: 2,
          area: '1500 sq ft',
          features: ['Elevator', 'Security', 'Parking', 'Balcony']
        },
        owner: adminUser._id
      },
      {
        title: 'BMW 5 Series - Premium Car',
        description: 'Luxury sedan with automatic transmission, leather seats, and latest safety features.',
        category: 'car',
        images: [
          'https://images.unsplash.com/photo-1555215695-3004980ad54e?w=800'
        ],
        pricePerDay: 4500,
        location: 'Bhubaneswar',
        availability: true,
        specifications: {
          features: ['Automatic', 'AC', 'GPS', 'Leather Seats', 'Bluetooth']
        },
        owner: adminUser._id
      },
      {
        title: 'Mahindra XUV700 - SUV',
        description: '7-seater SUV with powerful engine and comfortable interiors.',
        category: 'car',
        images: [
          'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?w=800'
        ],
        pricePerDay: 3500,
        location: 'Bhubaneswar',
        availability: true,
        specifications: {
          features: ['7 Seater', 'Automatic', 'AC', 'GPS', 'Sunroof']
        },
        owner: adminUser._id
      },
      {
        title: 'Cozy 2BHK House',
        description: 'Independent house near Infocity IT Park. Fully furnished with modern kitchen.',
        category: 'house',
        images: [
          'https://images.unsplash.com/photo-1568605114967-8130f3a36994?w=800'
        ],
        pricePerDay: 1800,
        location: 'Infocity, Bhubaneswar',
        availability: true,
        specifications: {
          bedrooms: 2,
          bathrooms: 2,
          area: '1200 sq ft',
          features: ['WiFi', 'Parking', 'Kitchen', 'Furnished']
        },
        owner: adminUser._id
      }
    ];

    const createdRentals = await RentalProduct.insertMany(sampleRentals);
    console.log(`${createdRentals.length} rental products created successfully`);
    
    process.exit();
  } catch (error) {
    console.error('Error seeding data:', error);
    process.exit(1);
  }
};

seedRentals();