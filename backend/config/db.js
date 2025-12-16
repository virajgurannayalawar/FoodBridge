import mongoose from 'mongoose';

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI, {
      // No need for deprecated options in Mongoose 8.x
    });

    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
    
    // Create geospatial indexes after connection
    await createGeospatialIndexes();
    
  } catch (error) {
    console.error(`❌ MongoDB Connection Error: ${error.message}`);
    process.exit(1);
  }
};

// Create 2dsphere indexes for geospatial queries
const createGeospatialIndexes = async () => {
  try {
    const db = mongoose.connection.db;
    
    // Check if collections exist before creating indexes
    const collections = await db.listCollections().toArray();
    const collectionNames = collections.map(c => c.name);
    
    // User location index (for volunteers)
    if (collectionNames.includes('users')) {
      await db.collection('users').createIndex({ 
        "location": "2dsphere" 
      });
      console.log('✅ Created 2dsphere index on users.location');
    }
    
    // 🚨 DELETED OR COMMENTED OUT THIS SECTION FOR DONATIONS 🚨
// // Donation donor location index
// if (collectionNames.includes('donations')) {
//     await db.collection('donations').createIndex({
//         "donorLocation": "2dsphere"
//     });
//     console.log( '✅ Created 2dsphere index on donations.donorLocation' );
// }
// 🚨 END DELETION/COMMENT OUT 🚨
    
    // ServiceRequest pickup/delivery location indexes
    if (collectionNames.includes('servicerequests')) {
      await db.collection('servicerequests').createIndex({ 
        "pickupLocation": "2dsphere" 
      });
      await db.collection('servicerequests').createIndex({ 
        "deliveryLocation": "2dsphere" 
      });
      console.log('✅ Created 2dsphere indexes on servicerequests');
    }
    
  } catch (error) {
    console.warn('⚠️  Geospatial index creation warning:', error.message);
    console.log('ℹ️  Indexes will be created when collections are first used');
  }
};

export default connectDB;
