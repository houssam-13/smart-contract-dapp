export default function EmptyState({ title, description, actionText, actionLink }) {
    return (
      <div className="text-center p-12 border-2 border-dashed border-gray-200 rounded-xl">
        <div className="mb-6 text-6xl">📄</div>
        <h3 className="text-xl font-semibold mb-2">{title}</h3>
        <p className="text-gray-600 mb-6 max-w-md mx-auto">{description}</p>
        <Link
          to={actionLink}
          className="inline-block bg-blue-600 text-white px-6 py-2 rounded-lg
                   hover:bg-blue-700 transition-colors"
        >
          {actionText}
        </Link>
      </div>
    );
  }