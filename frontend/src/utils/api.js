/**
 * utils/api.js
 * Centralised API client for TweetSense backend.
 * Provides normalized error handling and typed helper functions.
 */

import axios from 'axios'

const client = axios.create({
  baseURL: '/api',
  timeout: 25000,
})

/**
 * Format and extract friendly error messages from backend responses.
 */
export function extractErrorMessage(err) {
  if (!err) return 'An unexpected error occurred.'

  // Backend structured error detail
  const detail = err.response?.data?.detail
  if (detail) {
    if (typeof detail === 'string') return detail
    if (detail.message) {
      if (detail.suggestion) return `${detail.message} ${detail.suggestion}`
      return detail.message
    }
    if (detail.error) return detail.error
  }

  if (err.response?.status === 503) {
    return 'Service unavailable or API credentials not configured.'
  }
  if (err.code === 'ECONNABORTED') {
    return 'Request timed out. Please try again.'
  }
  if (err.message === 'Network Error' || err.code === 'ERR_NETWORK') {
    return 'Unable to connect to TweetSense backend. Make sure the backend server is running on port 8000.'
  }

  return err.message || 'Something went wrong.'
}

/**
 * Check backend health & subsystem readiness.
 */
export async function checkBackendHealth() {
  const { data } = await client.get('/health')
  return data
}

/**
 * Search public posts (supports Local Dataset, X API v2, and Bluesky public search).
 */
export async function searchTweets({ query, searchBy = 'keyword', limit = 100, source = 'local' }) {
  const { data } = await client.get('/search', {
    params: { query, search_by: searchBy, limit, source },
  })
  return data
}

/**
 * Analyze an individual tweet for sentiment, sarcasm, and feature attribution.
 */
export async function analyzeSingleTweet(text) {
  const { data } = await client.post('/analyze-tweet', { text })
  return data
}

/**
 * Ingest a new custom tweet into the platform's dataset and run live NLP analysis.
 */
export async function ingestTweet({ text, username, likes, retweets }) {
  const { data } = await client.post('/ingest-tweet', {
    text,
    username: username || 'anonymous',
    likes: Number(likes) || 0,
    retweets: Number(retweets) || 0,
  })
  return data
}

/**
 * Fetch model specs, empirical evaluation metrics, and confusion matrix.
 */
export async function fetchModelInfo() {
  const { data } = await client.get('/model/info')
  return data
}

/**
 * Fetch base64 word cloud image.
 */
export async function fetchWordCloud({ query, searchBy = 'keyword', limit = 200, source = 'local' }) {
  const { data } = await client.get('/wordcloud', {
    params: { query, search_by: searchBy, limit, source },
  })
  return data.image
}

/**
 * Generate CSV export download URL.
 */
export function getExportUrl({ query, searchBy = 'keyword', limit = 500, source = 'local' }) {
  const params = new URLSearchParams({ query, search_by: searchBy, limit, source })
  return `/api/export?${params.toString()}`
}

/**
 * Dataset overview stats.
 */
export async function fetchDatasetStats() {
  const { data } = await client.get('/stats')
  return data
}
