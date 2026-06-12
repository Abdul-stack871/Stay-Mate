import React, { useState, useEffect } from 'react';
import { MessageSquare, ThumbsUp, Send, Users, Plus, Trash2, ArrowRight } from 'lucide-react';
import { communityAPI } from '../services/api';

export default function Community() {
  const [posts, setPosts] = useState([]);
  const [activeGroup, setActiveGroup] = useState('All');
  const [loading, setLoading] = useState(false);

  // Post creation
  const [showPostModal, setShowPostModal] = useState(false);
  const [titleInput, setTitleInput] = useState('');
  const [contentInput, setContentInput] = useState('');
  const [groupSelect, setGroupSelect] = useState('PSG Students');

  // Comment views
  const [activeCommentPostId, setActiveCommentPostId] = useState(null);
  const [commentsList, setCommentsList] = useState([]);
  const [commentInput, setCommentInput] = useState('');

  const groups = ['All', 'PSG Students', 'Karpagam Students', 'Anna University Students'];
  const currentUserId = parseInt(localStorage.getItem('userId'));

  useEffect(() => {
    fetchPosts();
  }, [activeGroup]);

  const fetchPosts = async () => {
    setLoading(true);
    try {
      const groupParam = activeGroup === 'All' ? '' : activeGroup;
      const res = await communityAPI.getPosts(groupParam);
      setPosts(res.data);
    } catch (err) {
      console.error("Error loading community posts", err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreatePost = async (e) => {
    e.preventDefault();
    try {
      await communityAPI.createPost({
        title: titleInput,
        content: contentInput,
        communityName: groupSelect
      });
      setTitleInput('');
      setContentInput('');
      setShowPostModal(false);
      fetchPosts();
    } catch (err) {
      alert("Failed to create post.");
    }
  };

  const handleLike = async (postId) => {
    try {
      const res = await communityAPI.toggleLike(postId);
      setPosts(prev => prev.map(p => {
        if (p.id === postId) {
          return {
            ...p,
            isLiked: res.data.liked,
            likesCount: res.data.likesCount
          };
        }
        return p;
      }));
    } catch (err) {
      console.error("Error liking post", err);
    }
  };

  const handleViewComments = async (postId) => {
    if (activeCommentPostId === postId) {
      setActiveCommentPostId(null);
      return;
    }
    try {
      const res = await communityAPI.getComments(postId);
      setCommentsList(res.data);
      setActiveCommentPostId(postId);
    } catch (err) {
      console.error("Error loading comments", err);
    }
  };

  const handleCommentSubmit = async (e, postId) => {
    e.preventDefault();
    if (!commentInput.trim()) return;
    try {
      const res = await communityAPI.addComment(postId, { content: commentInput });
      setCommentsList(prev => [...prev, res.data]);
      setCommentInput('');
    } catch (err) {
      alert("Failed to submit comment.");
    }
  };

  const handlePostDelete = async (postId) => {
    if (!window.confirm("Are you sure you want to delete this post?")) return;
    try {
      await communityAPI.deletePost(postId);
      setPosts(prev => prev.filter(p => p.id !== postId));
    } catch (err) {
      alert("Failed to remove post.");
    }
  };

  return (
    <div className="page-enter max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Title */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-200 dark:border-slate-800 pb-6 mb-8">
        <div>
          <h1 className="text-3xl font-bold dark:text-white">Student Community Board</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Share housing leads, ask questions, or connect with peers near university hubs.
          </p>
        </div>
        
        <button
          onClick={() => setShowPostModal(true)}
          className="px-4 py-2.5 bg-primary-600 hover:bg-primary-700 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all shadow"
        >
          <Plus size={14} /> Start Discussion
        </button>
      </div>

      {/* College Group Filter Tabs */}
      <div className="flex flex-wrap gap-2 mb-8">
        {groups.map(g => (
          <button
            key={g}
            onClick={() => setActiveGroup(g)}
            className={`px-4 py-1.5 rounded-full text-xs font-medium border transition-all ${
              activeGroup === g
                ? 'bg-primary-600 border-primary-600 text-white'
                : 'bg-white border-slate-200 dark:bg-slate-900 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50'
            }`}
          >
            {g}
          </button>
        ))}
      </div>

      {/* Posts List */}
      {loading ? (
        <p className="text-center py-12 text-slate-400 text-sm">Loading discussion posts...</p>
      ) : posts.length > 0 ? (
        <div className="space-y-6">
          {posts.map(p => (
            <div key={p.id} className="p-6 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl shadow-sm space-y-4">
              
              {/* Post Header */}
              <div className="flex justify-between items-start gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center font-bold text-slate-700 dark:text-slate-300">
                    {p.student?.name?.charAt(0)}
                  </div>
                  <div>
                    <h4 className="font-bold text-sm text-slate-900 dark:text-white">{p.student?.name}</h4>
                    <span className="text-[10px] text-primary-500 font-bold bg-primary-50 dark:bg-primary-950/20 px-2 py-0.5 rounded mt-0.5 inline-block">
                      {p.communityName}
                    </span>
                  </div>
                </div>
                {p.student?.id === currentUserId && (
                  <button
                    onClick={() => handlePostDelete(p.id)}
                    className="p-1.5 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-lg transition-colors"
                    title="Remove Post"
                  >
                    <Trash2 size={14} />
                  </button>
                )}
              </div>

              {/* Content */}
              <div>
                <h3 className="text-base font-extrabold dark:text-white leading-snug">{p.title}</h3>
                <p className="mt-2 text-xs text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-wrap">{p.content}</p>
              </div>

              {/* Actions Footer */}
              <div className="pt-4 border-t border-slate-50 dark:border-slate-800/50 flex gap-4 text-xs font-semibold">
                <button
                  onClick={() => handleLike(p.id)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-colors ${
                    p.isLiked
                      ? 'bg-primary-50 text-primary-600 dark:bg-primary-950/30 dark:text-primary-400'
                      : 'text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  <ThumbsUp size={14} fill={p.isLiked ? "currentColor" : "none"} />
                  <span>Like ({p.likesCount})</span>
                </button>

                <button
                  onClick={() => handleViewComments(p.id)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-colors ${
                    activeCommentPostId === p.id
                      ? 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-200'
                      : 'text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  <MessageSquare size={14} />
                  <span>Comments</span>
                </button>
              </div>

              {/* Comments Subsection drawer */}
              {activeCommentPostId === p.id && (
                <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 space-y-4">
                  
                  {/* Comments Listing */}
                  <div className="space-y-3 pl-4 border-l-2 border-slate-100 dark:border-slate-800">
                    {commentsList.length > 0 ? (
                      commentsList.map(c => (
                        <div key={c.id} className="text-xs">
                          <div className="flex gap-2 items-center mb-1">
                            <span className="font-bold text-slate-900 dark:text-slate-200">{c.student?.name}</span>
                            <span className="text-[9px] text-slate-400">
                              {new Date(c.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                          <p className="text-slate-600 dark:text-slate-300 leading-normal">{c.content}</p>
                        </div>
                      ))
                    ) : (
                      <p className="text-[10px] text-slate-400 italic">No comments on this post yet.</p>
                    )}
                  </div>

                  {/* Comment input form */}
                  <form onSubmit={(e) => handleCommentSubmit(e, p.id)} className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Write a reply..."
                      value={commentInput}
                      onChange={(e) => setCommentInput(e.target.value)}
                      className="flex-grow px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs focus:outline-none dark:text-white"
                    />
                    <button
                      type="submit"
                      className="p-2 bg-primary-600 hover:bg-primary-700 text-white rounded-xl transition-all"
                    >
                      <Send size={12} />
                    </button>
                  </form>

                </div>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-16 bg-white dark:bg-slate-900 border border-dashed rounded-3xl text-slate-400">
          <Users className="mx-auto opacity-30 mb-2" size={32} />
          <p className="text-sm">No discussions found in this section. Be the first to start a thread!</p>
        </div>
      )}

      {/* Post Modal form */}
      {showPostModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/50 backdrop-blur-sm">
          <div className="w-full max-w-lg p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-xl space-y-4">
            <div className="flex justify-between items-center border-b dark:border-slate-800 pb-3">
              <h3 className="font-bold text-base dark:text-white">Create New Post</h3>
              <button onClick={() => setShowPostModal(false)} className="text-slate-400 hover:text-slate-650">✕</button>
            </div>

            <form onSubmit={handleCreatePost} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-500 mb-1">Select College Group Board</label>
                <select
                  value={groupSelect}
                  onChange={(e) => setGroupSelect(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 dark:bg-slate-950 border dark:border-slate-800 rounded-xl focus:outline-none dark:text-white font-medium"
                >
                  <option>PSG Students</option>
                  <option>Karpagam Students</option>
                  <option>Anna University Students</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-500 mb-1">Topic Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Vacancies in Avinashi Road or best study cafes"
                  value={titleInput}
                  onChange={(e) => setTitleInput(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 dark:bg-slate-950 border dark:border-slate-800 rounded-xl focus:outline-none dark:text-white"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-500 mb-1">Details Context</label>
                <textarea
                  rows="5"
                  required
                  placeholder="Elaborate details on your query or listing details..."
                  value={contentInput}
                  onChange={(e) => setContentInput(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 dark:bg-slate-950 border dark:border-slate-800 rounded-xl focus:outline-none dark:text-white"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-primary-600 hover:bg-primary-700 text-white rounded-xl font-bold flex items-center justify-center gap-1.5 transition-all shadow"
              >
                Publish Thread <ArrowRight size={14} />
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
