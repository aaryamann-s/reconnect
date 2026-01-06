import * as SQLite from "expo-sqlite";

const getDb = async () => {
  const db = await SQLite.openDatabaseAsync("reconnect", {
    useNewConnection: true,
  });
  return db;
};

const createContactsTable = async (db) => {
  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS contacts (id INTEGER PRIMARY KEY AUTOINCREMENT, label TEXT NOT NULL, relation TEXT NOT NULL, notes TEXT, interval_label TEXT NOT NULL CHECK (interval_label IN ('DAY', 'WEEK', 'MONTH', 'YEAR')), interval_num INTEGER NOT NULL);
    `);
};

const createConversationsTable = async (db) => {
  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS conversations (id INTEGER PRIMARY KEY AUTOINCREMENT, contactId TEXT NOT NULL, datetime DATETIME NOT NULL, title TEXT NOT NULL, description TEXT, notes TEXT, rating INTEGER NOT NULL);
    `);
};

export const fetchContacts = async (db) => {
  const allRows = await db.getAllAsync("SELECT * FROM contacts");
  return allRows;
};

export const fetchConversations = async (db) => {
  const allRows = await db.getAllAsync("SELECT * FROM conversations");
  return allRows;
};

export const addContact = async (db, contact) => {
  const addedContact = await db.execAsync(
    `INSERT INTO contacts (label, relation, notes, interval_label, interval_num) VALUES('${contact.label}', '${contact.relation}', '${contact.notes}', '${contact.interval_label}', ${contact.interval_num})`
  );
  return addedContact;
};

export const updateContact = async (db, id, contact) => {
  const updatedContact = await db.execAsync(
    `UPDATE contacts SET label='${contact.label}', relation='${contact.relation}', notes='${contact.notes}', interval_label='${contact.interval_label}', interval_num=${contact.interval_num} WHERE id=${id}`
  );
  return updatedContact;
};

export const deleteContact = async (db, id) => {
  const deletedContact = await db.execAsync(
    `DELETE FROM contacts WHERE id=${id}`
  );
  return deletedContact;
};

export const addConversation = async (db, contactId, conversation) => {
  // Format datetime as ISO string to preserve local time
  const date = conversation.timestamp;
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  const seconds = String(date.getSeconds()).padStart(2, "0");
  const datetimeStr = `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;

  const query = `INSERT INTO conversations (contactId, title, datetime, description, notes, rating) VALUES('${contactId}', '${conversation.title}', '${datetimeStr}', '${conversation.description}', '${conversation.notes}', ${conversation.rating})`;
  console.log("CHECK!", query);
  const addedConversation = await db.execAsync(query);
  return addedConversation;
};

export const updateConversation = async (db, conversationId, conversation) => {
  // Format datetime as ISO string to preserve local time
  const date = conversation.timestamp;
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  const seconds = String(date.getSeconds()).padStart(2, "0");
  const datetimeStr = `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;

  const query = `UPDATE conversations SET title='${conversation.title}', datetime='${datetimeStr}', description='${conversation.description}', notes='${conversation.notes}', rating=${conversation.rating} WHERE id=${conversationId}`;
  const updatedConversation = await db.execAsync(query);
  return updatedConversation;
};

export const deleteConversation = async (db, conversationId) => {
  const deletedConversation = await db.execAsync(
    `DELETE FROM conversations WHERE id=${conversationId}`
  );
  return deletedConversation;
};

export const initializeDb = async () => {
  const db = await getDb();
  await createContactsTable(db);
  await createConversationsTable(db);
  return db;
};
