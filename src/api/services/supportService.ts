import { axiosClient, mockResponse, USE_MOCK } from '../axiosClient';

export const supportService = {
  async sendMessage(payload: Record<string, string>): Promise<void> {
    if (!USE_MOCK) await axiosClient.post('/support/messages', payload);
    else await mockResponse(null, 600);
  },
};
