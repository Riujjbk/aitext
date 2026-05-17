// frontend/src/hooks/useSSE.js
import { useState, useEffect, useRef, useCallback } from 'react';
import { projectsApi } from '../api/client';

export function useSSE(projectId) {
  const [status, setStatus] = useState(null);
  const [message, setMessage] = useState('');
  const [isConnected, setIsConnected] = useState(false);
  const [error, setError] = useState(null);

  const eventSourceRef = useRef(null);
  const pollIntervalRef = useRef(null);
  const isPollingRef = useRef(false);

  const stopPolling = useCallback(() => {
    if (pollIntervalRef.current) {
      clearInterval(pollIntervalRef.current);
      pollIntervalRef.current = null;
    }
    isPollingRef.current = false;
  }, []);

  const startPolling = useCallback(async () => {
    if (isPollingRef.current) return;
    isPollingRef.current = true;

    pollIntervalRef.current = setInterval(async () => {
      try {
        const { data } = await projectsApi.get(projectId);
        setStatus(data.status);
        setMessage(getMessageFromStatus(data.status));

        if (data.status === 'PUBLISHED' || data.status === 'ERROR' || data.status === 'INIT') {
          stopPolling();
        }
      } catch (e) {
        console.error('Poll error:', e);
      }
    }, 2000);
  }, [projectId, stopPolling]);

  const getMessageFromStatus = (status) => {
    const messages = {
      'INIT': '等待开始',
      'TITLE_GENERATING': '正在生成标题...',
      'TITLE_GENERATED': '标题生成完成',
      'TITLE_SELECTED': '已选择标题',
      'OUTLINE_GENERATING': '正在生成大纲...',
      'OUTLINE_GENERATED': '大纲生成完成',
      'OUTLINE_EDITED': '大纲已编辑',
      'CONTENT_GENERATING': '正在生成正文...',
      'CONTENT_GENERATED': '正文生成完成',
      'IMAGE_ANALYZING': '正在分析配图需求...',
      'IMAGE_ANALYZED': '配图需求分析完成',
      'IMAGE_FETCHING': '正在获取配图...',
      'IMAGE_FETCHED': '配图获取完成',
      'PUBLISHED': '文章已完成',
      'ERROR': '处理失败',
    };
    return messages[status] || status;
  };

  useEffect(() => {
    if (!projectId) return;

    // 建立 SSE 连接
    const eventSource = new EventSource(`/api/projects/${projectId}/events`);
    eventSourceRef.current = eventSource;

    eventSource.onopen = () => {
      setIsConnected(true);
      setError(null);
    };

    eventSource.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        setStatus(data.status);
        setMessage(data.message || getMessageFromStatus(data.status));

        if (data.type === 'complete' || data.type === 'error') {
          eventSource.close();
          setIsConnected(false);
        }
      } catch (e) {
        console.error('SSE parse error:', e);
      }
    };

    eventSource.onerror = () => {
      // SSE 断开时，切换到 HTTP 轮询
      eventSource.close();
      setIsConnected(false);
      startPolling();
    };

    return () => {
      eventSource.close();
      stopPolling();
    };
  }, [projectId, startPolling, stopPolling]);

  return {
    status,
    message,
    isConnected,
    error,
    isPolling: isPollingRef.current,
  };
}
