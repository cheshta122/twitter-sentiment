/**
 * hooks/useSentiment.js
 * Comprehensive application state management for search, single-tweet analysis,
 * model benchmarking, and backend health monitoring.
 */

import { useState, useCallback, useEffect } from 'react'
import {
  searchTweets,
  analyzeSingleTweet,
  ingestTweet,
  fetchModelInfo,
  fetchWordCloud,
  getExportUrl,
  checkBackendHealth,
  extractErrorMessage,
} from '../utils/api'

const INITIAL_SEARCH = {
  tweets: [],
  summary: null,
  keywords: [],
  hashtags: [],
  wordCloudImg: null,
  query: '',
  searchBy: 'keyword',
  source: 'local',
}

export function useSentiment() {
  const [searchState, setSearchState] = useState(INITIAL_SEARCH)
  const [loading, setLoading] = useState(false)
  const [wcLoading, setWcLoading] = useState(false)
  const [error, setError] = useState(null)
  const [errorDetail, setErrorDetail] = useState(null)

  // Single Tweet Analyzer state
  const [singleLoading, setSingleLoading] = useState(false)
  const [singleResult, setSingleResult] = useState(null)
  const [singleError, setSingleError] = useState(null)

  // Model info / benchmark state
  const [modelInfo, setModelInfo] = useState(null)
  const [modelLoading, setModelLoading] = useState(false)

  // Backend connection status
  const [backendOnline, setBackendOnline] = useState(true)

  // Persistent search history
  const [history, setHistory] = useState(() => {
    try {
      return JSON.parse(sessionStorage.getItem('tweetsense_history') || '[]')
    } catch {
      return []
    }
  })

  // Health check on initial mount
  const verifyHealth = useCallback(async () => {
    try {
      await checkBackendHealth()
      setBackendOnline(true)
    } catch {
      setBackendOnline(false)
    }
  }, [])

  useEffect(() => {
    verifyHealth()
  }, [verifyHealth])

  const _pushHistory = useCallback((q, by, src) => {
    setHistory(prev => {
      const entry = { query: q, searchBy: by, source: src, ts: Date.now() }
      const next = [entry, ...prev.filter(h => h.query !== q || h.source !== src)].slice(0, 10)
      sessionStorage.setItem('tweetsense_history', JSON.stringify(next))
      return next
    })
  }, [])

  /** Main search action (supports Local Dataset & Live X) */
  const search = useCallback(async ({ query, searchBy = 'keyword', limit = 100, source = 'local' }) => {
    if (!query.trim()) return

    setLoading(true)
    setError(null)
    setErrorDetail(null)
    setWcLoading(false)

    try {
      const data = await searchTweets({ query: query.trim(), searchBy, limit, source })
      setBackendOnline(true)

      setSearchState({
        tweets: data.tweets,
        summary: data.summary,
        keywords: data.keywords,
        hashtags: data.hashtags,
        wordCloudImg: data.wordcloud || null,
        query: query.trim(),
        searchBy,
        source,
      })

      _pushHistory(query.trim(), searchBy, source)

      // Fetch word cloud asynchronously
      if (data.tweets.length > 0 && source !== 'bluesky') {
        setWcLoading(true)
        fetchWordCloud({ query: query.trim(), searchBy, limit: 200, source })
          .then(img => setSearchState(s => ({ ...s, wordCloudImg: img })))
          .catch(() => {})
          .finally(() => setWcLoading(false))
      }
    } catch (err) {
      if (err.message === 'Network Error' || err.code === 'ERR_NETWORK') {
        setBackendOnline(false)
      }
      const rawDetail = err?.response?.data?.detail
      setErrorDetail(typeof rawDetail === 'object' ? rawDetail : null)
      setError(extractErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }, [_pushHistory])

  /** Analyze an individual tweet */
  const analyzeTweet = useCallback(async (text) => {
    if (!text || !text.trim()) return

    setSingleLoading(true)
    setSingleError(null)

    try {
      const data = await analyzeSingleTweet(text.trim())
      setSingleResult(data)
      setBackendOnline(true)
      return data
    } catch (err) {
      if (err.message === 'Network Error' || err.code === 'ERR_NETWORK') {
        setBackendOnline(false)
      }
      setSingleError(extractErrorMessage(err))
    } finally {
      setSingleLoading(false)
    }
  }, [])

  /** Fetch technical model evaluation benchmark */
  const fetchModelBenchmark = useCallback(async () => {
    setModelLoading(true)
    try {
      const data = await fetchModelInfo()
      setModelInfo(data)
      setBackendOnline(true)
    } catch (err) {
      if (err.message === 'Network Error' || err.code === 'ERR_NETWORK') {
        setBackendOnline(false)
      }
    } finally {
      setModelLoading(false)
    }
  }, [])

  const exportUrl = searchState.query
    ? getExportUrl({
        query: searchState.query,
        searchBy: searchState.searchBy,
        source: searchState.source,
      })
    : null

  /** Ingest a new tweet into dataset & analyze */
  const ingestNewTweet = useCallback(async (tweetData) => {
    setSingleLoading(true)
    setSingleError(null)
    try {
      const res = await ingestTweet(tweetData)
      setSingleResult(res.tweet)
      return res
    } catch (err) {
      const msg = extractErrorMessage(err)
      setSingleError(msg)
      throw err
    } finally {
      setSingleLoading(false)
    }
  }, [])

  const clearHistory = useCallback(() => {
    setHistory([])
    sessionStorage.removeItem('tweetsense_history')
  }, [])

  return {
    ...searchState,
    loading,
    wcLoading,
    error,
    errorDetail,
    history,
    exportUrl,
    backendOnline,
    search,
    clearHistory,
    verifyHealth,
    // Single tweet analyzer
    singleResult,
    singleLoading,
    singleError,
    analyzeTweet,
    ingestNewTweet,
    // Model benchmark
    modelInfo,
    modelLoading,
    fetchModelBenchmark,
  }
}
