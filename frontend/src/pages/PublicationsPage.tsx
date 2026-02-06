import { useEffect, useState } from 'react';
import { usePublicationsStore } from '../store/usePublicationsStore';
import { useSocket } from '../hooks/useSocket';
import { Heart, Send, MessageSquare, Clock } from 'lucide-react';
import { format } from 'date-fns';

export default function PublicationsPage() {
  const { publications, isLoading, fetchPublications, createPublication, toggleLike } =
    usePublicationsStore();
  const [newMessage, setNewMessage] = useState('');
  const [isCreating, setIsCreating] = useState(false);

  useSocket();

  useEffect(() => {
    fetchPublications();
  }, [fetchPublications]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim()) return;
    setIsCreating(true);
    try {
      await createPublication(newMessage.trim());
      setNewMessage('');
    } finally {
      setIsCreating(false);
    }
  };

  const handleLike = async (publicationId: string) => {
    await toggleLike(publicationId);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Create Publication */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <MessageSquare className="w-5 h-5 text-primary-600" />
          Create Publication
        </h2>
        <form onSubmit={handleCreate}>
          <textarea
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder="What's on your mind?"
            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-all resize-none"
            rows={3}
            required
          />
          <div className="flex justify-end mt-3">
            <button
              type="submit"
              disabled={isCreating || !newMessage.trim()}
              className="flex items-center gap-2 bg-primary-600 text-white px-5 py-2.5 rounded-lg font-medium hover:bg-primary-700 focus:ring-4 focus:ring-primary-200 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Send className="w-4 h-4" />
              {isCreating ? 'Publishing...' : 'Publish'}
            </button>
          </div>
        </form>
      </div>

      {/* Publications Feed */}
      {isLoading ? (
        <div className="flex justify-center py-20">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
        </div>
      ) : publications.length === 0 ? (
        <div className="text-center py-20 text-gray-500">
          <MessageSquare className="w-12 h-12 mx-auto mb-4 text-gray-300" />
          <p>No publications yet. Be the first to post!</p>
        </div>
      ) : (
        <div className="space-y-4">
          {publications.map((pub) => (
            <div
              key={pub.id}
              className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow"
            >
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 bg-primary-100 rounded-xl flex items-center justify-center flex-shrink-0">
                  <span className="text-sm font-bold text-primary-700">
                    {pub.user?.firstName?.[0] || '?'}{pub.user?.lastName?.[0] || '?'}
                  </span>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-semibold text-gray-900">
                      {pub.user?.firstName} {pub.user?.lastName}
                    </span>
                    <span className="text-sm text-gray-400">@{pub.user?.username}</span>
                  </div>
                  <p className="text-gray-700 whitespace-pre-wrap break-words">{pub.message}</p>
                  <div className="flex items-center justify-between mt-4 pt-3 border-t border-gray-100">
                    <div className="flex items-center gap-1 text-sm text-gray-400">
                      <Clock className="w-3.5 h-3.5" />
                      {format(new Date(pub.publicationDate), 'MMM d, yyyy h:mm a')}
                    </div>
                    <button
                      onClick={() => handleLike(pub.id)}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                        pub.userHasLiked
                          ? 'bg-red-50 text-red-600 hover:bg-red-100'
                          : 'bg-gray-50 text-gray-500 hover:bg-gray-100'
                      }`}
                    >
                      <Heart
                        className={`w-4 h-4 ${pub.userHasLiked ? 'fill-current' : ''}`}
                      />
                      <span>{pub.likesCount}</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
