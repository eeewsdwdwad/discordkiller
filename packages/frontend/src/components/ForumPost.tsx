import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';

interface ForumReply {
  id: string;
  content: string;
  author: {
    id: string;
    username: string;
    avatar?: string;
  };
  createdAt: string;
}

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

const ForumPost: React.FC = () => {
  const { postId } = useParams<{ postId: string }>();
  const navigate = useNavigate();
  const [post, setPost] = useState<ForumPost | null>(null);
  const [replies, setReplies] = useState<ForumReply[]>([]);
  const [replyContent, setReplyContent] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPost();
    fetchReplies();
  }, [postId]);

  const fetchPost = async () => {
    try {
      const response = await axios.get(`/api/forums/posts/${postId}`);
      setPost(response.data);
    } catch (error) {
      console.error('Failed to fetch post:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchReplies = async () => {
    try {
      const response = await axios.get(`/api/forums/posts/${postId}/replies`);
      setReplies(response.data);
    } catch (error) {
      console.error('Failed to fetch replies:', error);
    }
  };

  const handleVote = async (value: number) => {
    try {
      await axios.post(`/api/forums/posts/${postId}/vote`, { value });
      fetchPost();
    } catch (error) {
      console.error('Failed to vote:', error);
    }
  };

  const handleReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyContent.trim()) return;

    try {
      await axios.post(`/api/forums/posts/${postId}/replies`, {
        content: replyContent,
      });
      setReplyContent('');
      fetchReplies();
    } catch (error) {
      console.error('Failed to add reply:', error);
    }
  };

  if (loading || !post) {
    return <div className="p-4">Loading...</div>;
  }

  return (
    <div className="flex flex-col h-full bg-gray-800">
      <div className="p-4 border-b border-gray-700">
        <button
          onClick={() => navigate(-1)}
          className="text-blue-400 hover:text-blue-300 mb-4"
        >
          ← Back to Forum
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        <div className="bg-gray-700 rounded-lg p-6 mb-4">
          <div className="flex gap-4">
            <div className="flex flex-col items-center gap-2">
              <button
                onClick={() => handleVote(post.userVote === 1 ? 0 : 1)}
                className={`p-2 rounded ${
                  post.userVote === 1 ? 'text-orange-500' : 'text-gray-400 hover:text-orange-500'
                }`}
              >
                ▲
              </button>
              <span className="text-lg font-bold text-white">{post.voteScore}</span>
              <button
                onClick={() => handleVote(post.userVote === -1 ? 0 : -1)}
                className={`p-2 rounded ${
                  post.userVote === -1 ? 'text-blue-500' : 'text-gray-400 hover:text-blue-500'
                }`}
              >
                ▼
              </button>
            </div>

            <div className="flex-1">
              <div className="flex items-center gap-2 mb-3">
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

              <h1 className="text-2xl font-bold text-white mb-3">{post.title}</h1>

              <div className="flex flex-wrap gap-2 mb-4">
                {post.tags.map((tag) => (
                  <span
                    key={tag}
                    className="text-xs bg-gray-600 text-gray-300 px-2 py-1 rounded"
                  >
                    {tag}
                  </span>
                ))}
              </div>

              <div className="text-gray-300 mb-4 whitespace-pre-wrap">{post.content}</div>

              <div className="flex items-center gap-4 text-sm text-gray-400">
                <span>Posted by {post.author.username}</span>
                <span>{post.viewCount} views</span>
                <span>{new Date(post.createdAt).toLocaleDateString()}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="mb-4">
          <h2 className="text-xl font-bold text-white mb-3">
            {replies.length} {replies.length === 1 ? 'Reply' : 'Replies'}
          </h2>

          {!post.locked && (
            <form onSubmit={handleReply} className="bg-gray-700 rounded-lg p-4 mb-4">
              <textarea
                value={replyContent}
                onChange={(e) => setReplyContent(e.target.value)}
                placeholder="Write a reply..."
                className="w-full bg-gray-600 text-white rounded p-3 mb-3 min-h-[100px] resize-none"
                disabled={post.locked}
              />
              <button
                type="submit"
                className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
                disabled={!replyContent.trim() || post.locked}
              >
                Post Reply
              </button>
            </form>
          )}

          <div className="space-y-3">
            {replies.map((reply) => (
              <div key={reply.id} className="bg-gray-700 rounded-lg p-4">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 bg-gray-600 rounded-full flex items-center justify-center text-white font-bold">
                    {reply.author.username[0].toUpperCase()}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="font-semibold text-white">{reply.author.username}</span>
                      <span className="text-sm text-gray-400">
                        {new Date(reply.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <div className="text-gray-300 whitespace-pre-wrap">{reply.content}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ForumPost;
