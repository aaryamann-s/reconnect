import {
  addContact,
  addConversation,
  deleteContact,
  deleteConversation,
  fetchConversations,
  updateContact,
  updateConversation,
} from "@/lib/store";
import { createContext, useEffect, useState } from "react";
import { fetchContacts, initializeDb } from "../lib/store";

export const DBContext = createContext(null);

export const DBProvider = ({ children }) => {
  const [db, setDb] = useState(null);
  const [contacts, setContacts] = useState([]);
  const [conversations, setConversations] = useState([]);

  useEffect(() => {
    const initialize = async () => {
      const db = await initializeDb();
      const dbContacts = await fetchContacts(db);
      const dbConversations = await fetchConversations(db);
      console.log("CHECK", dbConversations);
      setDb(db);
      setContacts(dbContacts);
      setConversations(dbConversations);
    };
    initialize();
  }, []);
  return (
    <DBContext.Provider
      value={{
        contacts,
        conversations,
        addContact: async (contact) => {
          await addContact(db, contact);
          const dbContacts = await fetchContacts(db);
          setContacts(dbContacts);
        },
        updateContact: async (id, contact) => {
          await updateContact(db, id, contact);
          const dbContacts = await fetchContacts(db);
          setContacts(dbContacts);
        },
        deleteContact: async (id) => {
          await deleteContact(db, id);
          const dbContacts = await fetchContacts(db);
          setContacts(dbContacts);
        },
        addConversation: async (contactId, conversation) => {
          addConversation(db, contactId, conversation);
          const dbConversations = await fetchConversations(db);
          setConversations(dbConversations);
        },
        updateConversation: async (conversationId, conversation) => {
          await updateConversation(db, conversationId, conversation);
          const dbConversations = await fetchConversations(db);
          setConversations(dbConversations);
        },
        deleteConversation: async (conversationId) => {
          await deleteConversation(db, conversationId);
          const dbConversations = await fetchConversations(db);
          setConversations(dbConversations);
        },
      }}
    >
      {children}
    </DBContext.Provider>
  );
};
