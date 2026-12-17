import api from "./api";
import { readEvents } from "../utils/fahim";

const base = "/fahim/conversations";
const get = (url, params, signal) => api.get(url, { params, signal, timeout: 20000 }).then((res) => res.data);
export const getCatalog = () => get("/fahim/context");
export const getUsage = () => get("/fahim/usage");
export const getPreferences = () => get("/fahim/preferences");
export const savePreferences = (prefs) => api.patch("/fahim/preferences", prefs).then((res) => res.data);
export const listChats = (q, page, signal) => get(base, { q, page }, signal);
export const getMessages = (id, before, signal) => get(base + "/" + id + "/messages", { before }, signal);
export const getSource = (id, chunkId) => get(base + "/" + id + "/sources/" + chunkId);
export const createChat = (data, signal) => api.post(base, data, { signal, timeout: 20000 }).then((res) => res.data.conversation);
export const changeChat = (id, data) => api.patch(base + "/" + id, data).then((res) => res.data.conversation);
export const deleteChat = (id) => api.delete(base + "/" + id);

export async function generate(id, data, signal, onEvent) {
  const path = base + "/" + id + (data.turnId ? "/regenerate" : "/messages");
  const response = await api.post(path, data, {
    adapter: "fetch", responseType: "stream", signal, timeout: 190000,
    validateStatus: (status) => status !== 401,
  });
  if (response.status !== 200) {
    const error = await new Response(response.data).json();
    throw Object.assign(new Error(error.message), { status: response.status });
  }
  return readEvents(response.data, signal, onEvent);
}
