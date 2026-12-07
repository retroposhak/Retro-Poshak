import api from './api';

export const newsletterService = {
  // ✅ Updated to accept phone
  async subscribe(email, phone, source = 'footer') {
    const { data } = await api.post('/newsletter', { email, phone, source });
    return data;
  },
};