import apiClient from "./apiClient";

export const dashboardAPI = {
  getAllRecentActivities: async ({ orgId, type }) => {
    return await apiClient.get("/api/dashboard/getAllRecentActivities", {
      params: { orgId, type },
    });
  },

  getVehicleStatus: async ({ orgId, type }) => {
    return await apiClient.get("/api/dashboard/getAllDashBoardVehicleDetails", {
      params: { orgId, type },
    });
  },
};
