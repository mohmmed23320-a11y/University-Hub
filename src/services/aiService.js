
import api from "./api";

// Send a message to AI and save it in MongoDB
export const sendAIMessage = async (message, conversationId = null) => {
  const response = await api.post("/ai/chat", {
    message,
    ...(conversationId ? { conversationId } : {}),
  });

  return response.data;
};

// Get all conversations belonging to the logged-in user
export const getAIConversations = async () => {
  const response = await api.get("/ai/conversations");

  return response.data;
};

// Get a specific conversation
export const getAIConversation = async (conversationId) => {
  const response = await api.get(
    `/ai/conversations/${conversationId}`
  );

  return response.data;
};

// Delete a specific conversation
export const deleteAIConversation = async (conversationId) => {
  const response = await api.delete(
    `/ai/conversations/${conversationId}`
  );

  return response.data;
};
