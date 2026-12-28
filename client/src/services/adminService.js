import api from "./api";

const unwrap = (res) => res.data;
const fail = (err, fallback) => {
  const msg =
    err?.response?.data?.message ||
    err?.response?.data?.error ||
    err?.message ||
    fallback;
  // Re-throw with a readable message so toasts show the real reason
  const e = new Error(msg);
  e.status = err?.response?.status;
  throw e;
};

export const adminService = {
  stats: async () => {
    try {
      return unwrap(await api.get("/admin/stats")).stats;
    } catch (e) {
      fail(e, "Failed to load stats");
    }
  },

  products: {
    list: async (params) => {
      try {
        return unwrap(await api.get("/admin/products", { params }));
      } catch (e) {
        fail(e, "Failed to load products");
      }
    },
    get: async (id) => {
      try {
        return unwrap(await api.get(`/admin/products/${id}`)).product;
      } catch (e) {
        fail(e, "Failed to load product");
      }
    },
    create: async (payload) => {
      try {
        return unwrap(await api.post("/admin/products", payload)).product;
      } catch (e) {
        fail(e, "Failed to create product");
      }
    },
    update: async (id, payload) => {
      try {
        return unwrap(await api.patch(`/admin/products/${id}`, payload))
          .product;
      } catch (e) {
        fail(e, "Failed to update product");
      }
    },
    remove: async (id) => {
      try {
        return unwrap(await api.delete(`/admin/products/${id}`));
      } catch (e) {
        fail(e, "Failed to delete product");
      }
    },
    uploadImages: async (files) => {
      try {
        const fd = new FormData();
        files.forEach((f) => fd.append("images", f));
        const { data } = await api.post("/admin/products/upload", fd, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        return data.urls;
      } catch (e) {
        fail(e, "Image upload failed");
      }
    },
  },

  orders: {
    list: async (params) => {
      try {
        return unwrap(await api.get("/admin/orders", { params }));
      } catch (e) {
        fail(e, "Failed to load orders");
      }
    },
    updateStatus: async (id, status) => {
      try {
        return unwrap(await api.patch(`/admin/orders/${id}/status`, { status }))
          .order;
      } catch (e) {
        fail(e, "Failed to update order status");
      }
    },
    updateTracking: async (id, trackingNumber) => {
      try {
        return unwrap(
          await api.patch(`/admin/orders/${id}/tracking`, { trackingNumber }),
        ).order;
      } catch (e) {
        fail(e, "Failed to update tracking");
      }
    },
    syncShiprocket: async (id) => {
      try {
        return unwrap(await api.post(`/admin/orders/${id}/sync-shiprocket`));
      } catch (e) {
        fail(e, "Failed to sync with Shiprocket");
      }
    },
  },

  users: {
    list: async (params) => {
      try {
        return unwrap(await api.get("/admin/users", { params }));
      } catch (e) {
        fail(e, "Failed to load users");
      }
    },
  },

  coupons: {
    list: async () => {
      try {
        return unwrap(await api.get("/admin/coupons")).coupons;
      } catch (e) {
        fail(e, "Failed to load coupons");
      }
    },
    create: async (payload) => {
      try {
        return unwrap(await api.post("/admin/coupons", payload)).coupon;
      } catch (e) {
        fail(e, "Failed to create coupon");
      }
    },
    update: async (id, payload) => {
      try {
        return unwrap(await api.patch(`/admin/coupons/${id}`, payload)).coupon;
      } catch (e) {
        fail(e, "Failed to update coupon");
      }
    },
    remove: async (id) => {
      try {
        return unwrap(await api.delete(`/admin/coupons/${id}`));
      } catch (e) {
        fail(e, "Failed to delete coupon");
      }
    },
  },

  categories: async () => {
    try {
      return unwrap(await api.get("/admin/categories")).categories;
    } catch (e) {
      fail(e, "Failed to load categories");
    }
  },
};
