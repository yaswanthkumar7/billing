const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const dbPath = path.join(__dirname, '../data/local_db.json');

// Ensure database directory and file exist
function initDbFile() {
  const dir = path.dirname(dbPath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  if (!fs.existsSync(dbPath)) {
    fs.writeFileSync(dbPath, JSON.stringify({
      users: [],
      customers: [],
      invoices: []
    }, null, 2));
  }
}

class LocalModel {
  constructor(collectionName) {
    this.collectionName = collectionName;
    initDbFile();
  }

  _read() {
    initDbFile();
    const data = fs.readFileSync(dbPath, 'utf8');
    return JSON.parse(data)[this.collectionName] || [];
  }

  _write(dataList) {
    initDbFile();
    const fileData = JSON.parse(fs.readFileSync(dbPath, 'utf8'));
    fileData[this.collectionName] = dataList;
    fs.writeFileSync(dbPath, JSON.stringify(fileData, null, 2));
  }

  async find(query = {}) {
    const list = this._read();
    return list.filter(item => {
      for (let key in query) {
        const val = query[key];
        if (val instanceof RegExp) {
          if (!val.test(item[key])) return false;
        } else if (typeof val === 'object' && val !== null) {
          // Handle simple MongoDB operators if needed, like $or
          if (key === '$or' && Array.isArray(val)) {
            return val.some(subQuery => {
              return Object.keys(subQuery).every(subKey => item[subKey] === subQuery[subKey]);
            });
          }
        } else if (item[key] !== val) {
          return false;
        }
      }
      return true;
    });
  }

  async findOne(query = {}) {
    const list = await this.find(query);
    return list[0] || null;
  }

  async findById(id) {
    return this.findOne({ _id: id });
  }

  async create(doc) {
    const list = this._read();
    const newDoc = {
      _id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      ...doc
    };
    list.push(newDoc);
    this._write(list);
    return newDoc;
  }

  async findByIdAndUpdate(id, update, options = {}) {
    const list = this._read();
    const index = list.findIndex(item => item._id === id);
    if (index === -1) return null;
    
    const original = list[index];
    // Simple update logic (handling standard object updates)
    let updateData = { ...update };
    // Mongoose updates might use $set operator
    if (update.$set) {
      updateData = { ...updateData, ...update.$set };
      delete updateData.$set;
    }

    const updated = {
      ...original,
      ...updateData,
      updatedAt: new Date().toISOString()
    };
    list[index] = updated;
    this._write(list);
    return options.new ? updated : original;
  }

  async findByIdAndDelete(id) {
    const list = this._read();
    const index = list.findIndex(item => item._id === id);
    if (index === -1) return null;
    const deleted = list.splice(index, 1)[0];
    this._write(list);
    return deleted;
  }
}

// Defining schemas using Mongoose for regular MongoDB connection
const userSchema = new mongoose.Schema({
  _id: { type: String, default: () => crypto.randomUUID() },
  username: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  companyName: String,
  address: String,
  phone: String,
  upiId: String,
  upiName: String,
  gstNumber: String,
  currency: { type: String, default: 'INR' },
  defaultTax: { type: Number, default: 0 },
  invoicePrefix: { type: String, default: 'INV-' }
}, { timestamps: true });

const customerSchema = new mongoose.Schema({
  _id: { type: String, default: () => crypto.randomUUID() },
  userId: { type: String, required: true },
  name: { type: String, required: true },
  email: String,
  phone: String,
  address: String,
  company: String
}, { timestamps: true });



const invoiceSchema = new mongoose.Schema({
  _id: { type: String, default: () => crypto.randomUUID() },
  userId: { type: String, required: true },
  invoiceNumber: { type: String, required: true },
  customerId: { type: String, required: true },
  customerName: { type: String, required: true },
  customerEmail: String,
  customerPhone: String,
  customerAddress: String,
  date: { type: String, required: true },
  dueDate: { type: String, required: true },
  items: [{
    description: String,
    quantity: Number,
    price: Number,
    total: Number
  }],
  subtotal: Number,
  taxRate: Number,
  taxAmount: Number,
  total: Number,
  status: { type: String, enum: ['Draft', 'Unpaid', 'Paid', 'Overdue'], default: 'Unpaid' },
  upiUrl: String,
  paymentConfirmedAt: String,
  paymentRef: String
}, { timestamps: true });

let db = {
  isFallback: false,
  User: null,
  Customer: null,
  Invoice: null
};

const connectDB = async () => {
  const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/accounts_billing';
  
  try {
    console.log('Connecting to MongoDB...');
    // We add a short timeout for connection so it switches to local DB quickly if MongoDB is not running
    await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 2500
    });
    
    console.log('MongoDB connected successfully!');
    db.isFallback = false;
    db.User = mongoose.model('User', userSchema);
    db.Customer = mongoose.model('Customer', customerSchema);
    db.Invoice = mongoose.model('Invoice', invoiceSchema);

    // Seed from local_db.json if MongoDB is empty
    try {
      const userCount = await db.User.countDocuments();
      if (userCount === 0 && fs.existsSync(dbPath)) {
        console.log('Seeding MongoDB from local_db.json...');
        const localData = JSON.parse(fs.readFileSync(dbPath, 'utf8'));
        if (localData.users && localData.users.length > 0) {
          await db.User.insertMany(localData.users);
        }
        if (localData.customers && localData.customers.length > 0) {
          await db.Customer.insertMany(localData.customers);
        }

        if (localData.invoices && localData.invoices.length > 0) {
          await db.Invoice.insertMany(localData.invoices);
        }
        console.log('🎉 MongoDB database successfully seeded from local JSON database!');
      }
    } catch (seedError) {
      console.warn('⚠️ Seeding MongoDB failed:', seedError.message);
    }
  } catch (error) {
    console.warn('⚠️ MongoDB Connection Failed. Falling back to local JSON file database!');
    console.warn(`Error: ${error.message}`);
    
    db.isFallback = true;
    db.User = new LocalModel('users');
    db.Customer = new LocalModel('customers');
    db.Invoice = new LocalModel('invoices');
  }
};

module.exports = { connectDB, db };
