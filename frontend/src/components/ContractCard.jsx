export default function ContractCard({ contract, status }) {
    return (
      <div className="bg-white border border-gray-200 rounded-xl p-5 hover:shadow-lg transition-shadow">
        <div className="flex items-center justify-between mb-4">
          <span className={`px-2 py-1 text-xs rounded-full ${statusColors[status]}`}>
            {status}
          </span>
          <div className="text-xs text-gray-500">
            Created {formatDate(contract.createdAt)}
          </div>
        </div>
        
        <h3 className="text-lg font-semibold mb-2">{contract.title}</h3>
        
        <div className="space-y-2 mb-6">
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600">Amount</span>
            <span className="font-mono">{contract.amount} ETH</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600">Recipient</span>
            <span className="font-mono text-sm">{shortenAddress(contract.recipient)}</span>
          </div>
        </div>
  
        <Link 
          to={`/contracts/${contract.id}`}
          className="w-full block text-center py-2 px-4 border border-gray-200 rounded-lg
                   hover:border-blue-500 hover:text-blue-600 transition-colors"
        >
          View Details
        </Link>
      </div>
    );
  }