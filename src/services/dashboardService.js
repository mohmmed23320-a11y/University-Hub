import api from "./api";

const home = "/dashboard";
const request = (method, url, data, config) => api({ method, url, data, timeout: 18000, ...config }).then((r) => r.data);
export const loadHome = (signal) => request("get", home, undefined, { signal });
export const saveLayout = (data) => request("patch", home + "/preferences", data);
export const readEvents = (start, days, signal) => request("get", home + "/events", undefined, { params: { start, days }, signal });
export const writeEvent = (id, data) => request(id ? "patch" : "post", home + "/events" + (id ? "/" + id : ""), data);
export const removeEvent = (id) => request("delete", home + "/events/" + id);
export const readNotices = () => request("get", "/notifications/preferences");
export const writeNotices = (data) => request("patch", "/notifications/preferences", data);
export const resolveNotice = (id) => request("get", "/notifications/" + id + "/open");
