import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';

interface ForumPost {
  id: string;
  title: string;
  content: string;
  author: {
    id: string;
    username: string;
    avatar?: string;
  };
  tags: string[];
  pinned: boolean;
  locked: boolean;
  viewCount: number;
  voteScore: number;
  userVote?: number;
  _count: {
    replies: number;
  };
  createdAt: string;
}

const ForumChannel: React.FC = () => {
  const { channelId } = useParams<{ channelId: string }>();
  const [posts, setPosts] = useState<ForumPost[]>([]);
  const [sortBy, setSortBy] = useState<'new' | 'top' | 'hot'>('hot');
  const [loading, setLoading] = useState(true);
  const [showCreatePost, setShowCreatePost] = useState(false);

  useEffect(() => {
    fetchPosts();
  }, [channelId, sortBy]);

  const fetchPosts = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`/api/forums/channels/${channelId}/posts`, {
        params: { sort: sortBy },
      });
      setPosts(response.data);
    } catch (error) {
      console.error('Failed to fetch posts:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleVote = async (postId: string, value: number) => {
    try {
      await axios.post(`/api/forums/posts/${postId}/vote`, { value });
      fetchPosts();
    } catch (error) {
      console.error('Failed to vote:', error);
    }
  };

  if (loading) {
    return <div className="p-4">Loading...</div>;
  }

  return (
    <div className="flex flex-col h-full bg-gray-800">
      <div className="p-4 border-b border-gray-700">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-white">Forum</h2>
          <button
            onClick={() => setShowCreatePost(true)}
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            Create Post
          </button>
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => setSortBy('hot')}
            className={`px-3 py-1 rounded ${
              sortBy === 'hot' ? 'bg-blue-600 text-white' : 'bg-gray-700 text-gray-300'
            }`}
          >
            Hot
          </button>
          <button
            onClick={() => setSortBy('new')}
            className={`px-3 py-1 rounded ${
              sortBy === 'new' ? 'bg-blue-600 text-white' : 'bg-gray-700 text-gray-300'
            }`}
          >
            New
          </button>
          <button
            onClick={() => setSortBy('top')}
            className={`px-3 py-1 rounded ${
              sortBy === 'top' ? 'bg-blue-600 text-white' : 'bg-gray-700 text-gray-300'
            }`}
          >
            Top
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {posts.map((post) => (
          <div
            key={post.id}
            className="bg-gray-700 rounded-lg p-4 hover:bg-gray-650 cursor-pointer"
          >
            <div className="flex gap-3">
              <div className="flex flex-col items-center gap-1">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleVote(post.id, post.userVote === 1 ? 0 : 1);
                  }}
                  className={`p-1 rounded ${
                    post.userVote === 1 ? 'text-orange-500' : 'text-gray-400 hover:text-orange-500'
                  }`}
                >
                  ▲
                </button>
                <span className="text-sm font-bold text-white">{post.voteScore}</span>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleVote(post.id, post.userVote === -1 ? 0 : -1);
                  }}
                  className={`p-1 rounded ${
                    post.userVote === -1 ? 'text-blue-500' : 'text-gray-400 hover:text-blue-500'
                  }`}
                >
                  ▼
                </button>
              </div>

              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  {post.pinned && (
                    <span className="text-xs bg-green-600 text-white px-2 py-1 rounded">
                      Pinned
                    </span>
                  )}
                  {post.locked && (
                    <span className="text-xs bg-red-600 text-white px-2 py-1 rounded">
                      Locked
                    </span>
                  )}
                </div>

                <h3 className="text-lg font-semibold text-white mb-1">{post.title}</h3>

                <div className="flex flex-wrap gap-2 mb-2">
                  {post.tags.map((tag) => (
                    <span
                      key={tag}
                      className="text-xs bg-gray-600 text-gray-300 px-2 py-1 rounded"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                <div className="flex items-center gap-4 text-sm text-gray-400">
                  <span>by {post.author.username}</span>
                  <span>{post._count.replies} replies</span>
                  <span>{post.viewCount} views</span>
                  <span>{new Date(post.createdAt).toLocaleDateString()}</span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ForumChannel;
