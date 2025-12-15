const { Low } = require('lowdb');
const { JSONFile } = require('lowdb/node');
const { nanoid } = require('nanoid');

// 初始化数据库
const adapter = new JSONFile('./server/models/db.json');
const defaultData = {
  users: [],
  documents: []
};
const db = new Low(adapter, defaultData);

// 初始化数据结构
async function initDB() {
  await db.read();
  await db.write();
}

// 用户模型
const User = {
  async create(userData) {
    await db.read();
    const user = {
      id: nanoid(),
      ...userData,
      createdAt: new Date().toISOString()
    };
    db.data.users.push(user);
    await db.write();
    return user;
  },
  
  async findByEmail(email) {
    await db.read();
    return db.data.users.find(user => user.email === email);
  },
  
  async findById(id) {
    await db.read();
    return db.data.users.find(user => user.id === id);
  }
};

// 文档模型
const Document = {
  async create(docData) {
    await db.read();
    const document = {
      id: nanoid(),
      ...docData,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    db.data.documents.push(document);
    await db.write();
    return document;
  },
  
  async findAll() {
    await db.read();
    return db.data.documents;
  },
  
  async findById(id) {
    await db.read();
    return db.data.documents.find(doc => doc.id === id);
  },
  
  async update(id, updateData) {
    await db.read();
    const index = db.data.documents.findIndex(doc => doc.id === id);
    if (index !== -1) {
      db.data.documents[index] = {
        ...db.data.documents[index],
        ...updateData,
        updatedAt: new Date().toISOString()
      };
      await db.write();
      return db.data.documents[index];
    }
    return null;
  },
  
  async delete(id) {
    await db.read();
    const index = db.data.documents.findIndex(doc => doc.id === id);
    if (index !== -1) {
      const deletedDoc = db.data.documents.splice(index, 1)[0];
      await db.write();
      return deletedDoc;
    }
    return null;
  },
  
  async search(query) {
    await db.read();
    const searchTerm = query.toLowerCase();
    return db.data.documents.filter(doc => {
      return (
        doc.title.toLowerCase().includes(searchTerm) ||
        doc.description.toLowerCase().includes(searchTerm) ||
        (doc.ocrText && doc.ocrText.toLowerCase().includes(searchTerm))
      );
    });
  }
};

module.exports = {
  initDB,
  User,
  Document
};
