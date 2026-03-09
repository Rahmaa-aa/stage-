/**
 * REFCAMP — Clear Database Script
 * Uses Mongoose (already installed in the server) to drop all collections
 */
import mongoose from 'mongoose'

const MONGO_URI = 'mongodb://localhost:27017/refcamp'

async function clear() {
    await mongoose.connect(MONGO_URI)
    const db = mongoose.connection.db
    const collections = await db.listCollections().toArray()
    for (const col of collections) {
        await db.collection(col.name).deleteMany({})
        console.log('🗑️  Cleared:', col.name)
    }
    await mongoose.disconnect()
    console.log('\n✅ Database cleared. Now run: node ../seed.mjs\n')
}

clear().catch(console.error)
