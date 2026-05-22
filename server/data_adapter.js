const fs = require('fs');
const path = require('path');

// Local JSON Storage fallback for when MongoDB is not available
const DB_PATH = path.join(__dirname, 'db.json');

const initializeDB = () => {
  if (!fs.existsSync(DB_PATH)) {
    fs.writeFileSync(DB_PATH, JSON.stringify({
      expenses: [],
      budgets: [],
      recurring: [],
      goals: [],
      subscriptions: [],
      groupSplits: [],
      incomes: [],
      security: []
    }, null, 2));
  } else {
    // Ensure all collections exist in case of partial initialization
    const db = JSON.parse(fs.readFileSync(DB_PATH, 'utf8'));
    const collections = ['expenses', 'budgets', 'recurring', 'goals', 'subscriptions', 'groupSplits', 'incomes', 'security'];
    let updated = false;
    collections.forEach(c => {
      if (!db[c]) {
        db[c] = [];
        updated = true;
      }
    });
    if (updated) fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2));
  }
};

const readDB = () => {
  try {
    const data = fs.readFileSync(DB_PATH, 'utf8');
    return JSON.parse(data);
  } catch (err) {
    return { 
      expenses: [], budgets: [], recurring: [], 
      goals: [], subscriptions: [], groupSplits: [], incomes: [] 
    };
  }
};

const writeDB = (data) => {
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2));
};

// Mock Mongoose-like adapter with Chaining support
const createQuery = (data) => {
  const query = {
    _data: data,
    sort: (sortObj) => {
      // Simple date sort by default
      query._data.sort((a,b) => new Date(b.date) - new Date(a.date));
      return query;
    },
    limit: (n) => {
      query._data = query._data.slice(0, n);
      return query;
    },
    exec: () => query._data,
    then: (cb) => Promise.resolve(query._data).then(cb),
    catch: (cb) => Promise.resolve(query._data).catch(cb)
  };
  return query;
};

const genericActions = (collectionName) => ({
    find: (query = {}) => {
        let data = readDB()[collectionName] || [];
        // Basic date filtering if needed
        if (query.date && query.date.$gte) {
            data = data.filter(e => new Date(e.date) >= query.date.$gte && new Date(e.date) <= query.date.$lte);
        }
        return createQuery(data);
    },
    findOne: (query) => {
        const item = (readDB()[collectionName] || []).find(it => {
            return Object.entries(query).every(([k, v]) => it[k] === v);
        });
        return Promise.resolve(item);
    },
    save: (item) => {
        const db = readDB();
        if (!db[collectionName]) db[collectionName] = [];
        const newItem = { 
            ...item, 
            _id: Date.now().toString(),
            amount: item.amount ? Number(item.amount) : 0,
            monthlyLimit: item.monthlyLimit ? Number(item.monthlyLimit) : undefined,
            dailyLimit: item.dailyLimit ? Number(item.dailyLimit) : undefined,
            date: item.date || new Date().toISOString()
        };
        db[collectionName].push(newItem);
        writeDB(db);
        return Promise.resolve(newItem);
    },
    findByIdAndDelete: (id) => {
        const db = readDB();
        db[collectionName] = (db[collectionName] || []).filter(it => it._id !== id);
        writeDB(db);
        return Promise.resolve();
    },
    findOneAndUpdate: (query, update, options) => {
        const db = readDB();
        if (!db[collectionName]) db[collectionName] = [];
        
        // Sanitize update fields
        const sanitizedUpdate = { ...update };
        if (sanitizedUpdate.amount !== undefined) sanitizedUpdate.amount = Number(sanitizedUpdate.amount);
        if (sanitizedUpdate.monthlyLimit !== undefined) sanitizedUpdate.monthlyLimit = Number(sanitizedUpdate.monthlyLimit);
        if (sanitizedUpdate.dailyLimit !== undefined) sanitizedUpdate.dailyLimit = Number(sanitizedUpdate.dailyLimit);

        let index = db[collectionName].findIndex(it => {
            return Object.entries(query).every(([k, v]) => it[k] === v);
        });
        if (index === -1) {
            if (options && options.upsert) {
                const newItem = { ...query, ...sanitizedUpdate, _id: Date.now().toString() };
                db[collectionName].push(newItem);
                writeDB(db);
                return Promise.resolve(newItem);
            }
            return Promise.resolve(null);
        }
        db[collectionName][index] = { ...db[collectionName][index], ...sanitizedUpdate };
        writeDB(db);
        return Promise.resolve(db[collectionName][index]);
    }
});

const DataAdapter = {
  Expense: genericActions('expenses'),
  Budget: genericActions('budgets'),
  RecurringExpense: genericActions('recurring'),
  Goal: genericActions('goals'),
  Subscription: genericActions('subscriptions'),
  GroupSplit: genericActions('groupSplits'),
  Income: genericActions('incomes'),
  Security: genericActions('security')
};

module.exports = { DataAdapter, initializeDB };
