import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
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
  data: any;
  creator: {
    id: string;
    username: string;
    avatar: string | null;
  };
  reviews: Review[];
}

interface Review {
  id: string;
  rating: number;
  comment: string | null;
  createdAt: string;
  user: {
    id: string;
    username: string;
    avatar: string | null;
  };
}

export default function TemplateDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [template, setTemplate] = useState<Template | null>(null);
  const [loading, setLoading] = useState(true);
  const [serverName, setServerName] = useState('');
  const [creating, setCreating] = useState(false);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');

  useEffect(() => {
    fetchTemplate();
  }, [id]);

  const fetchTemplate = async () => {
    try {
      const response = await axios.get(`/api/templates/${id}`);
      setTemplate(response.data);
      setServerName(response.data.name);
    } catch (error) {
      console.error('Error fetching template:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleUseTemplate = async () => {
    if (!serverName.trim()) {
      alert('Please enter a server name');
      return;
    }

    try {
      setCreating(true);
      const response = await axios.post(`/api/templates/${id}/apply`, {
        serverName,
      });
      navigate(`/servers/${response.data.id}`);
    } catch (error) {
      console.error('Error creating server:', error);
      alert('Failed to create server');
    } finally {
      setCreating(false);
    }
  };

  const handleSubmitReview = async () => {
    try {
      await axios.post(`/api/templates/${id}/reviews`, {
        rating: reviewRating,
        comment: reviewComment,
      });
      setShowReviewForm(false);
      setReviewComment('');
      fetchTemplate();
    } catch (error) {
      console.error('Error submitting review:', error);
      alert('Failed to submit review');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (!template) {
    return (
      <div className="min-h-screen bg-gray-900 text-white flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-2">Template not found</h2>
          <button
            onClick={() => navigate('/templates')}
            className="text-blue-500 hover:underline"
          >
            Back to templates
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <button
          onClick={() => navigate('/templates')}
          className="mb-6 text-gray-400 hover:text-white"
        >
          ← Back to templates
        </button>

        {template.banner && (
          <img
            src={template.banner}
            alt={template.name}
            className="w-full h-48 object-cover rounded-lg mb-6"
          />
        )}

        <div className="flex items-start gap-4 mb-6">
          {template.icon && (
            <img
              src={template.icon}
              alt=""
              className="w-20 h-20 rounded-full"
            />
          )}
          <div className="flex-1">
            <h1 className="text-3xl font-bold mb-2">{template.name}</h1>
            <p className="text-gray-400 mb-2">{template.category}</p>
            <div className="flex items-center gap-4 text-sm">
              <span>⭐ {template.rating.toFixed(1)} ({template.reviews.length} reviews)</span>
              <span>{template.uses.toLocaleString()} uses</span>
            </div>
          </div>
        </div>

        <div className="bg-gray-800 rounded-lg p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4">Use this template</h2>
          <input
            type="text"
            placeholder="Server name"
            value={serverName}
            onChange={(e) => setServerName(e.target.value)}
            className="w-full px-4 py-2 bg-gray-700 rounded-lg mb-4 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            onClick={handleUseTemplate}
            disabled={creating}
            className="w-full bg-blue-600 hover:bg-blue-700 px-6 py-3 rounded-lg font-semibold disabled:opacity-50"
          >
            {creating ? 'Creating...' : 'Create Server'}
          </button>
        </div>

        <div className="bg-gray-800 rounded-lg p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4">Description</h2>
          <p className="text-gray-300">{template.description}</p>
        </div>

        <div className="bg-gray-800 rounded-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold">Reviews</h2>
            <button
              onClick={() => setShowReviewForm(!showReviewForm)}
              className="text-blue-500 hover:underline"
            >
              Write a review
            </button>
          </div>

          {showReviewForm && (
            <div className="mb-6 p-4 bg-gray-700 rounded-lg">
              <div className="mb-4">
                <label className="block mb-2">Rating</label>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      onClick={() => setReviewRating(star)}
                      className={`text-2xl ${
                        star <= reviewRating ? 'text-yellow-500' : 'text-gray-500'
                      }`}
                    >
                      ★
                    </button>
                  ))}
                </div>
              </div>
              <textarea
                placeholder="Your review (optional)"
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                className="w-full px-4 py-2 bg-gray-600 rounded-lg mb-4 focus:outline-none focus:ring-2 focus:ring-blue-500"
                rows={3}
              />
              <div className="flex gap-2">
                <button
                  onClick={handleSubmitReview}
                  className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-lg"
                >
                  Submit
                </button>
                <button
                  onClick={() => setShowReviewForm(false)}
                  className="bg-gray-600 hover:bg-gray-500 px-4 py-2 rounded-lg"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          {template.reviews.length === 0 ? (
            <p className="text-gray-400">No reviews yet</p>
          ) : (
            <div className="space-y-4">
              {template.reviews.map((review) => (
                <div key={review.id} className="border-t border-gray-700 pt-4">
                  <div className="flex items-center gap-3 mb-2">
                    {review.user.avatar && (
                      <img
                        src={review.user.avatar}
                        alt=""
                        className="w-8 h-8 rounded-full"
                      />
                    )}
                    <div>
                      <p className="font-semibold">{review.user.username}</p>
                      <div className="flex items-center gap-2 text-sm text-gray-400">
                        <span>{'★'.repeat(review.rating)}{'☆'.repeat(5 - review.rating)}</span>
                        <span>•</span>
                        <span>{new Date(review.createdAt).toLocaleDateString()}</span>
                      </div>
                    </div>
                  </div>
                  {review.comment && (
                    <p className="text-gray-300 ml-11">{review.comment}</p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
