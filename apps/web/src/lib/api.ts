import axios from 'axios'

// API base URL - update this to your backend URL
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api/v1'

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000, // 30 seconds
})

// Request interceptor for adding auth token
api.interceptors.request.use(
  (config) => {
    // Add auth token if available
    const token = localStorage.getItem('anonpay_token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      // Server responded with error status
      console.error('API Error:', error.response.data)

      // Handle specific error codes
      if (error.response.status === 401) {
        // Unauthorized - clear token and redirect to home
        localStorage.removeItem('anonpay_token')
        if (typeof window !== 'undefined') {
          window.location.href = '/'
        }
      }
    } else if (error.request) {
      // Request made but no response
      console.error('Network Error:', error.request)
    } else {
      // Error setting up request
      console.error('Request Error:', error.message)
    }

    return Promise.reject(error)
  }
)

// API methods
export const apiMethods = {
  // Payment Links
  getLinks: (walletAddress: string) => api.get(`/links/wallet/${walletAddress}`),
  getLink: (username: string) => api.get(`/links/${username}/public`),
  checkUsername: (username: string) => api.get(`/username/check/${username}`),
  createLink: (data: {
    username: string
    displayName?: string
    bio?: string
    walletAddress: string
    signature: string
    message: string
  }) => api.post('/links', data),
  updateLink: (linkId: string, data: { displayName?: string; bio?: string }) =>
    api.patch(`/links/${linkId}`, data),
  deleteLink: (linkId: string) => api.delete(`/links/${linkId}`),

  // Payments
  preparePayment: (data: { linkId: string; amount: number; note?: string }) =>
    api.post('/payments/prepare', data),
  confirmPayment: (data: {
    paymentId: string
    transactionId: string
    linkIdOnChain: string
  }) => api.post('/payments/confirm', data),
  getPayments: (linkId: string) => api.get(`/payments/link/${linkId}`),

  // Auth
  getNonce: (address: string) => api.get(`/auth/nonce/${address}`),
  verifySignature: (data: { address: string; signature: string; message: string }) =>
    api.post('/auth/verify', data),
  getUser: (address: string) => api.get(`/auth/user/${address}`),
}
