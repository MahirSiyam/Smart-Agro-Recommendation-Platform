import { api } from './client.js';

/**
 * @param {{ location: string, soilType: string, userId?: number }} body
 */
export async function fetchRecommendations(body) {
  const { data } = await api.post('/recommendations', body);
  return data;
}

export async function fetchAnalytics() {
  const { data } = await api.get('/analytics');
  return data;
}
