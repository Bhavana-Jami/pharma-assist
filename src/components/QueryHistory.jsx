"use client"

export default function QueryHistory({ queries, onSelectQuery }) {
  return (
    <div className="flex-1 overflow-y-auto p-4">
      <h2 className="text-sm font-semibold text-gray-900 mb-3">Recent Queries</h2>
      {queries.length === 0 ? (
        <p className="text-xs text-gray-500">No queries yet</p>
      ) : (
        <div className="space-y-2">
          {queries.map((query) => (
            <button
              key={query.id}
              onClick={() => onSelectQuery(query.query)}
              className="w-full text-left p-3 rounded-lg hover:bg-gray-50 border border-gray-200 transition-colors"
            >
              <p className="text-xs text-gray-900 line-clamp-2 mb-1">{query.query}</p>
              <p className="text-xs text-gray-500">{new Date(query.timestamp).toLocaleTimeString()}</p>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
