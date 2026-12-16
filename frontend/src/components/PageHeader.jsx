import { useNavigate } from "react-router-dom";

function PageHeader({ title, subtitle, showBack = true }) {
  const navigate = useNavigate();

  return (
    <div className="flex items-start justify-between gap-4 mb-8">
      <div>
        <h1 className="text-2xl font-bold text-[#211B45]">
          {title}
        </h1>
        {subtitle && (
          <p className="text-gray-600 text-sm mt-1">
            {subtitle}
          </p>
        )}
      </div>

      {showBack && (
        <button
          onClick={() => window.history.back()}
          className="text-sm text-indigo-800 hover:text-purple-800 border border-[#CBC7EB] bg-white rounded-xl px-4 py-2.5 transition hover:shadow-md shrink-0"
        >
          ← Back
        </button>
      )}
    </div>
  );
}

export default PageHeader;