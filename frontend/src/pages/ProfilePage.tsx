import { useEffect, useState } from 'react';
import { useAuthStore } from '../store/useAuthStore';
import { User as UserIcon, Calendar, AtSign, Clock } from 'lucide-react';
import { format } from 'date-fns';

export default function ProfilePage() {
  const { user, fetchProfile } = useAuthStore();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProfile().finally(() => setLoading(false));
  }, [fetchProfile]);

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (!user) {
    return <div className="text-center py-20 text-gray-500">Could not load profile</div>;
  }

  const infoItems = [
    { icon: UserIcon, label: 'Full Name', value: `${user.firstName} ${user.lastName}` },
    { icon: AtSign, label: 'Username', value: user.username },
    { icon: AtSign, label: 'Alias', value: user.alias || 'Not set' },
    {
      icon: Calendar,
      label: 'Birth Date',
      value: user.birthDate ? format(new Date(user.birthDate), 'MMMM d, yyyy') : 'Not set',
    },
    {
      icon: Clock,
      label: 'Member Since',
      value: user.createdAt ? format(new Date(user.createdAt), 'MMMM d, yyyy') : 'Unknown',
    },
  ];

  return (
    <div className="max-w-2xl mx-auto">
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="bg-gradient-to-r from-primary-500 to-primary-700 px-8 py-12">
          <div className="flex items-center gap-6">
            <div className="w-20 h-20 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center">
              <span className="text-3xl font-bold text-white">
                {user.firstName[0]}{user.lastName[0]}
              </span>
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white">
                {user.firstName} {user.lastName}
              </h1>
              <p className="text-primary-100 mt-1">@{user.username}</p>
            </div>
          </div>
        </div>

        <div className="p-8">
          <h2 className="text-lg font-semibold text-gray-900 mb-6">Profile Information</h2>
          <div className="space-y-4">
            {infoItems.map(({ icon: Icon, label, value }) => (
              <div key={label} className="flex items-center gap-4 py-3 border-b border-gray-100 last:border-0">
                <div className="w-10 h-10 bg-primary-50 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Icon className="w-5 h-5 text-primary-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-500">{label}</p>
                  <p className="font-medium text-gray-900">{value}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
