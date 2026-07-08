/**
 * mockBase44Client.js
 * A fully functional local-storage based mock of the Base44 SDK.
 * This removes dependency on external servers and prevents "blocking" issues.
 */

const STORAGE_KEY = "socialflow_local_db";

const initialData = {
  User: [
    { id: "u-1", full_name: "Admin User", email: "admin@test.com", password: "password123", role: "admin", created_date: new Date().toISOString() },
    { id: "u-2", full_name: "John Doe", email: "john@test.com", password: "password123", role: "user", created_date: new Date().toISOString() },
  ],
  Organization: [
    { id: "org-1", name: "Alpha Agency", owner_email: "admin@test.com", subscription_plan: "professional", subscription_status: "active", created_date: new Date().toISOString() }
  ],
  TeamMember: [
    { id: "tm-1", organization_id: "org-1", user_email: "admin@test.com", user_name: "Admin User", role: "admin", status: "active" }
  ],
  Post: [],
  PricingPlan: [
    { id: "p-1", name: "Free", slug: "free", price: 0, is_active: true, limits: { posts_per_month: 10, social_accounts: 2, team_members: 1 } },
    { id: "p-2", name: "Professional", slug: "professional", price: 99, is_active: true, popular: true, limits: { posts_per_month: 999999, social_accounts: 999999, team_members: 999999 } }
  ],
  BillingHistory: [],
  PaymentMethod: [],
  WhatsAppRechargePlan: [],
  ChatMessage: []
};

// Initialize DB if not exists
if (!localStorage.getItem(STORAGE_KEY)) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(initialData));
}

const getDB = () => JSON.parse(localStorage.getItem(STORAGE_KEY));
const saveDB = (data) => localStorage.setItem(STORAGE_KEY, JSON.stringify(data));

class EntityHandler {
  constructor(entityName) {
    this.name = entityName;
  }

  async list(sort = "") {
    const db = getDB();
    let items = [...(db[this.name] || [])];
    if (sort.startsWith('-')) {
      const field = sort.substring(1);
      items.sort((a, b) => (b[field] > a[field] ? 1 : -1));
    }
    return items;
  }

  async filter(query = {}, sort = "") {
    let items = await this.list(sort);
    return items.filter(item => {
      for (let key in query) {
        if (item[key] !== query[key]) return false;
      }
      return true;
    });
  }

  async create(data) {
    const db = getDB();
    const newItem = { 
      id: `${this.name.toLowerCase().substring(0, 1)}-${Math.random().toString(36).substr(2, 9)}`,
      created_date: new Date().toISOString(),
      ...data 
    };
    if (!db[this.name]) db[this.name] = [];
    db[this.name].push(newItem);
    saveDB(db);
    return newItem;
  }

  async update(id, data) {
    const db = getDB();
    const idx = db[this.name].findIndex(i => i.id === id);
    if (idx === -1) throw new Error("Not found");
    db[this.name][idx] = { ...db[this.name][idx], ...data };
    saveDB(db);
    return db[this.name][idx];
  }

  async delete(id) {
    const db = getDB();
    db[this.name] = db[this.name].filter(i => i.id !== id);
    saveDB(db);
    return { success: true };
  }
}

export const mockClient = {
  auth: {
    async login(email, password) {
      const db = getDB();
      const user = db.User.find(u => u.email === email && u.password === password);
      if (!user) throw new Error("Invalid credentials");
      localStorage.setItem("base44_access_token", "mock-token-" + user.id);
      localStorage.setItem("base44_logged_user_id", user.id);
      return { user, token: "mock-token-" + user.id };
    },
    async me() {
      const userId = localStorage.getItem("base44_logged_user_id");
      if (!userId) throw new Error("Not authenticated");
      const db = getDB();
      const user = db.User.find(u => u.id === userId);
      if (!user) throw new Error("User not found");
      return user;
    },
    async logout(url) {
      localStorage.removeItem("base44_access_token");
      localStorage.removeItem("base44_logged_user_id");
      if (url) window.location.href = url;
    },
    async updateMe(data) {
      const user = await this.me();
      const db = getDB();
      const idx = db.User.findIndex(u => u.id === user.id);
      db.User[idx] = { ...db.User[idx], ...data };
      saveDB(db);
      return db.User[idx];
    }
  },
  entities: new Proxy({}, {
    get: (target, name) => new EntityHandler(name)
  }),
  integrations: {
    Core: {
      async SendEmail(payload) {
        console.log("Mock Email Sent:", payload);
        return { success: true };
      }
    }
  },
  appLogs: {
    async logUserInApp(pageName) {
      console.log(`Mock Activity: User visited ${pageName}`);
      return { success: true };
    }
  },
  analytics: {
    async track(eventName, data) {
      console.log(`Mock Analytics: ${eventName}`, data);
      return { success: true };
    }
  }
};
