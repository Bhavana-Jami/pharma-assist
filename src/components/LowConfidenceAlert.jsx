export default function LowConfidenceAlert() {
  return (
    <div className="flex justify-start">
      <div className="card max-w-2xl p-4 border-yellow-300 bg-yellow-50">
        <div className="flex items-start space-x-3">
          <div className="w-8 h-8 bg-yellow-100 rounded-full flex items-center justify-center flex-shrink-0">
            <svg className="w-5 h-5 text-yellow-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
              />
            </svg>
          </div>
          <div className="flex-1">
            <h3 className="text-sm font-semibold text-yellow-900 mb-1">Insufficient Verified Information</h3>
            <p className="text-sm text-yellow-800 leading-relaxed mb-3">
              I don't have enough verified information in the knowledge base to provide a confident answer to your
              query.
            </p>
            <div className="bg-white border border-yellow-200 rounded-lg p-3 text-sm text-gray-700">
              <p className="font-medium mb-1">For accurate pharmaceutical information:</p>
              <ul className="list-disc list-inside space-y-1 text-xs">
                <li>Consult a licensed pharmacist or medical professional</li>
                <li>Try rephrasing your question with more specific details</li>
                <li>Check official drug reference materials</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
