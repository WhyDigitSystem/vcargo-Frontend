import apiClient from "./apiClient";

export const commentAPI = {
  createComment: (payload) =>
    apiClient.post("/api/ticketcontroller/createComments", payload),

  getCommentsMyServer: (ticketId) =>
    apiClient.get("/api/ticketcontroller/getAllCommentsMyServer", {
      params: { ticketId },
    }),

  getCommentsAnotherServer: (ticketId) =>
    apiClient.get("/api/ticketcontroller/getAllCommentsAnotherServer", {
      params: { ticketId },
    }),

  updateComment: (payload) =>
    apiClient.put("/api/ticketcontroller/updateComments", payload),

  deleteComment: (id) =>
    apiClient.delete(
      `/api/ticketcontroller/deleteComments?id=${id}&sourceId=${id}`,
    ),
  getTicketReport: (orgId) =>
    apiClient.get("/api/ticketcontroller/getTicketReport", {
      params: { orgId: 1000000003 },
    }),
};
