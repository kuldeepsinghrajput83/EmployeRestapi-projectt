import React from 'react';

export default function ApiResponsePanel({ lastApiLog }) {
  if (!lastApiLog) return null;

  const isSuccess = lastApiLog.status >= 200 && lastApiLog.status < 300;

  return (
    <section className="card api-panel">
      <div className="api-panel-header">
        <div className="api-meta">
          <span className={`method-badge method-${lastApiLog.method.toLowerCase()}`}>
            {lastApiLog.method}
          </span>
          <code className="api-url">{lastApiLog.url}</code>
          <span className={`status-code ${isSuccess ? 'ok' : 'err'}`}>
            HTTP {lastApiLog.status}
          </span>
        </div>
        <span className="muted">{lastApiLog.timestamp}</span>
      </div>

      <pre className="json-viewer">
        {JSON.stringify(lastApiLog.payload, null, 2)}
      </pre>
    </section>
  );
}
