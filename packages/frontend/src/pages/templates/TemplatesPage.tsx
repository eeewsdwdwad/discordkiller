import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

interface Template {
  id: string;
  name: string;
  description: string;
  category: string;
  icon: string | null;
  banner: string | null;
  uses: number;
  rating: number;
  creator: {
    id: string;
    username: string;
    avatar: string | null;
  };
  _count: {
    reviews: number;
  };
}

const categories = [
  'All',
  'Gaming',
  'Community',
  'Education',
  'Business',
  'Creative',
  'Support',
  'Social',
];

export default function TemplatesPage() {
  const [templates, setTemplates] = useState<Template[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('popular');
  const navigate = useNavigate();

  useEffect(() => {
    fetchTemplates();
  }, [selectedCategory, searchQuery, sortBy]);

  const fetchTemplates = async () => {
    try {
      setLoading(true);
      const params: any = { sort: sortBy };
      if (selectedCategory !== 'All') params.category = selectedCategory;
      if (searchQuery) params.search = searchQuery;

      const response = await axios.get('/api/templates', { params });
      setTemplates(response.data);
    } catch (error) {
      console.error('Error fetching templates:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleUseTemplate = (templateId: string) => {
    navigate(`/templates/${templateId}`);
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">Server Templates</h1>
          <p className="text-gray-400">
            Start your server with a pre-made template
          </p>
        </div>

        <div className="mb-6 flex flex-col md:flex-row gap-4">
          <input
            type="text"
            placeholder="Search templates..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="flex-1 px-4 py-2 bg-gray-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="px-4 py-2 bg-gray-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="popular">Most Popular</option>
            <option value="rating">Highest Rated</option>
            <option value="newest">Newest</option>
          </select>
        </div>

        <div className="mb-6 flex flex-wrap gap-2">
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={`px-4 py-2 rounded-lg transition ${
                selectedCategory === category
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
              }`}
            >
              {category}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
          </div>
        ) : templates.length === 0 ? (
          <div className="text-center py-12 text-gray-400">
            No templates found
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {templates.map((template) => (
              <div
                key={template.id}
                className="bg-gray-800 rounded-lg overflow-hidden hover:shadow-xl transition cursor-pointer"
                onClick={() => handleUseTemplate(template.id)}
              >
                {template.banner && (
                  <img
                    src={template.banner}
                    alt={template.name}
                    className="w-full h-32 object-cover"
                  />
                )}
                <div className="p-4">
                  <div className="flex items-center gap-3 mb-3">
                    {template.icon && (
                      <img
                        src={template.icon}
                        alt=""
                        className="w-12 h-12 rounded-full"
                      />
                    )}
                    <div>
                      <h3 className="font-semibold text-lg">{template.name}</h3>
                      <p className="text-sm text-gray-400">{template.category}</p>
                    </div>
                  </div>
                  <p className="text-gray-300 text-sm mb-4 line-clamp-2">
                    {template.description}
                  </p>
                  <div className="flex items-center justify-between text-sm text-gray-400">
                    <div className="flex items-center gap-4">
                      <span>⭐ {template.rating.toFixed(1)}</span>
                      <span>💬 {template._count.reviews}</span>
                    </div>
                    <span>{template.uses.toLocaleString()} uses</span>
                  </div>
                  <div className="mt-3 pt-3 border-t border-gray-700 flex items-center gap-2">
                    {template.creator.avatar && (
                      <img
                        src={template.creator.avatar}
                        alt=""
                        className="w-6 h-6 rounded-full"
                      />
                    )}
                    <span className="text-sm text-gray-400">
                      by {template.creator.username}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
