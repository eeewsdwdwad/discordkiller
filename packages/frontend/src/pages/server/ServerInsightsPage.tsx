import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { format, parseISO } from 'date-fns';

interface ServerInsights {
  currentStats: {
    totalMembers: number;
    activeMembers7d: number;
    activeMembers30d: number;
    todayMessages: number;
  };
  growthRate: string;
  metrics: Array<{
    date: string;
    memberCount: number;
    activeMembers: number;
    messageCount: number;
    voiceMinutes: number;
    newMembers: number;
    leftMembers: number;
  }>;
}

interface ActivityMetrics {
  metrics: Array<{
    date: string;
    messageCount: number;
    voiceMinutes: number;
    activeMembers: number;
  }>;
  activeChannels: Array<{
    id: string;
    name: string;
    type: string;
    messageCount: number;
  }>;
  peakHours: Array<{
    hour: number;
    count: number;
  }>;
}

interface EngagementMetrics {
  activeMembers: Array<{
    id: string;
    username: string;
    avatar: string | null;
    messageCount: number;
  }>;
  engagementRate: string;
  reactionsPerMessage: string;
  totalMessages: number;
  totalReactions: number;
}

interface RetentionMetrics {
  retention7d: string;
  retention30d: string;
  churnRate: string;
  cohortData: {
    sevenDays: { total: number; retained: number };
    thirtyDays: { total: number; retained: number };
  };
}

export default function ServerInsightsPage() {
  const { serverId } = useParams<{ serverId: string }>();
  const [days, setDays] = useState(30);
  const [insights, setInsights] = useState<ServerInsights | null>(null);
  const [activity, setActivity] = useState<ActivityMetrics | null>(null);
  const [engagement, setEngagement] = useState<EngagementMetrics | null>(null);
  const [retention, setRetention] = useState<RetentionMetrics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchInsights();
  }, [serverId, days]);

  const fetchInsights = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };

      const [insightsRes, activityRes, engagementRes, retentionRes] = await Promise.all([
        fetch(`/api/servers/${serverId}/insights?days=${days}`, { headers }),
        fetch(`/api/servers/${serverId}/insights/activity?days=${days}`, { headers }),
        fetch(`/api/servers/${serverId}/insights/engagement?days=${days}`, { headers }),
        fetch(`/api/servers/${serverId}/insights/retention`, { headers }),
      ]);

      setInsights(await insightsRes.json());
      setActivity(await activityRes.json());
      setEngagement(await engagementRes.json());
      setRetention(await retentionRes.json());
    } catch (error) {
      console.error('Error fetching insights:', error);
    } finally {
      setLoading(false);
    }
  };

  const exportData = () => {
    if (!insights) return;

    const csv = [
      ['Date', 'Members', 'Active Members', 'Messages', 'Voice Minutes', 'New Members', 'Left Members'],
      ...insights.metrics.map(m => [
        format(parseISO(m.date), 'yyyy-MM-dd'),
        m.memberCount,
        m.activeMembers,
        m.messageCount,
        m.voiceMinutes,
        m.newMembers,
        m.leftMembers,
      ]),
    ].map(row => row.join(',')).join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `server-insights-${format(new Date(), 'yyyy-MM-dd')}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-background-primary">
        <div className="text-text-secondary">Loading insights...</div>
      </div>
    );
  }

  if (!insights || !activity || !engagement || !retention) {
    return (
      <div className="flex items-center justify-center h-screen bg-background-primary">
        <div className="text-text-secondary">No data available</div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6 bg-background-primary min-h-screen">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-text-primary">Server Insights</h1>
        <div className="flex gap-4">
          <select
            value={days}
            onChange={(e) => setDays(Number(e.target.value))}
            className="bg-background-secondary text-text-primary px-4 py-2 rounded-lg border border-border-primary"
          >
            <option value={7}>Last 7 days</option>
            <option value={30}>Last 30 days</option>
            <option value={90}>Last 90 days</option>
          </select>
          <button
            onClick={exportData}
            className="bg-primary-500 hover:bg-primary-600 text-white px-4 py-2 rounded-lg"
          >
            Export CSV
          </button>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-background-secondary p-6 rounded-lg">
          <div className="text-text-secondary text-sm">Total Members</div>
          <div className="text-3xl font-bold text-text-primary mt-2">
            {insights.currentStats.totalMembers}
          </div>
          <div className="text-success-500 text-sm mt-2">
            {insights.growthRate}% growth
          </div>
        </div>
        <div className="bg-background-secondary p-6 rounded-lg">
          <div className="text-text-secondary text-sm">Active (7d)</div>
          <div className="text-3xl font-bold text-text-primary mt-2">
            {insights.currentStats.activeMembers7d}
          </div>
          <div className="text-text-secondary text-sm mt-2">
            {((insights.currentStats.activeMembers7d / insights.currentStats.totalMembers) * 100).toFixed(1)}% of total
          </div>
        </div>
        <div className="bg-background-secondary p-6 rounded-lg">
          <div className="text-text-secondary text-sm">Active (30d)</div>
          <div className="text-3xl font-bold text-white mt-2">
            {insights.currentStats.activeMembers30d}
          </div>
          <div className="text-text-secondary text-sm mt-2">
            {((insights.currentStats.activeMembers30d / insights.currentStats.totalMembers) * 100).toFixed(1)}% of total
          </div>
        </div>
        <div className="bg-background-secondary p-6 rounded-lg">
          <div className="text-text-secondary text-sm">Today's Messages</div>
          <div className="text-3xl font-bold text-white mt-2">
            {insights.currentStats.todayMessages}
          </div>
        </div>
      </div>

      {/* Member Growth Chart */}
      <div className="bg-background-secondary p-6 rounded-lg">
        <h2 className="text-xl font-bold text-white mb-4">Member Growth</h2>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={insights.metrics}>
            <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
            <XAxis
              dataKey="date"
              tickFormatter={(date) => format(parseISO(date), 'MMM dd')}
              stroke="#9CA3AF"
            />
            <YAxis stroke="#9CA3AF" />
            <Tooltip
              contentStyle={{ backgroundColor: '#1F2937', border: 'none', borderRadius: '8px' }}
              labelFormatter={(date) => format(parseISO(date), 'MMM dd, yyyy')}
            />
            <Legend />
            <Line type="monotone" dataKey="memberCount" stroke="#3B82F6" name="Total Members" />
            <Line type="monotone" dataKey="newMembers" stroke="#10B981" name="New Members" />
            <Line type="monotone" dataKey="leftMembers" stroke="#EF4444" name="Left Members" />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Activity Chart */}
      <div className="bg-background-secondary p-6 rounded-lg">
        <h2 className="text-xl font-bold text-white mb-4">Activity Metrics</h2>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={activity.metrics}>
            <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
            <XAxis
              dataKey="date"
              tickFormatter={(date) => format(parseISO(date), 'MMM dd')}
              stroke="#9CA3AF"
            />
            <YAxis stroke="#9CA3AF" />
            <Tooltip
              contentStyle={{ backgroundColor: '#1F2937', border: 'none', borderRadius: '8px' }}
              labelFormatter={(date) => format(parseISO(date), 'MMM dd, yyyy')}
            />
            <Legend />
            <Bar dataKey="messageCount" fill="#3B82F6" name="Messages" />
            <Bar dataKey="voiceMinutes" fill="#10B981" name="Voice Minutes" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Active Channels and Peak Hours */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-background-secondary p-6 rounded-lg">
          <h2 className="text-xl font-bold text-white mb-4">Most Active Channels</h2>
          <div className="space-y-3">
            {activity.activeChannels.slice(0, 5).map((channel, index) => (
              <div key={channel.id} className="flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <span className="text-text-secondary">#{index + 1}</span>
                  <span className="text-white">{channel.name}</span>
                  <span className="text-xs text-text-muted">({channel.type})</span>
                </div>
                <span className="text-primary-400">{channel.messageCount} msgs</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-background-secondary p-6 rounded-lg">
          <h2 className="text-xl font-bold text-white mb-4">Peak Activity Hours</h2>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={activity.peakHours}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis dataKey="hour" stroke="#9CA3AF" />
              <YAxis stroke="#9CA3AF" />
              <Tooltip
                contentStyle={{ backgroundColor: '#1F2937', border: 'none', borderRadius: '8px' }}
              />
              <Bar dataKey="count" fill="#8B5CF6" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Engagement Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-background-secondary p-6 rounded-lg">
          <h2 className="text-xl font-bold text-white mb-4">Top Contributors</h2>
          <div className="space-y-3">
            {engagement.activeMembers.slice(0, 10).map((member, index) => (
              <div key={member.id} className="flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <span className="text-text-secondary">#{index + 1}</span>
                  {member.avatar ? (
                    <img src={member.avatar} alt={member.username} className="w-8 h-8 rounded-full" />
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-primary-600 flex items-center justify-center text-white">
                      {member.username[0].toUpperCase()}
                    </div>
                  )}
                  <span className="text-white">{member.username}</span>
                </div>
                <span className="text-primary-400">{member.messageCount} msgs</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-background-secondary p-6 rounded-lg">
          <h2 className="text-xl font-bold text-white mb-4">Engagement Stats</h2>
          <div className="space-y-4">
            <div>
              <div className="text-text-secondary text-sm">Engagement Rate</div>
              <div className="text-3xl font-bold text-white">{engagement.engagementRate}%</div>
              <div className="text-text-muted text-sm">of members active</div>
            </div>
            <div>
              <div className="text-text-secondary text-sm">Reactions per Message</div>
              <div className="text-3xl font-bold text-white">{engagement.reactionsPerMessage}</div>
            </div>
            <div className="grid grid-cols-2 gap-4 mt-4">
              <div className="bg-background-tertiary p-3 rounded">
                <div className="text-text-secondary text-xs">Total Messages</div>
                <div className="text-xl font-bold text-white">{engagement.totalMessages}</div>
              </div>
              <div className="bg-background-tertiary p-3 rounded">
                <div className="text-text-secondary text-xs">Total Reactions</div>
                <div className="text-xl font-bold text-white">{engagement.totalReactions}</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Retention Analysis */}
      <div className="bg-background-secondary p-6 rounded-lg">
        <h2 className="text-xl font-bold text-white mb-4">Retention Analysis</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <div className="text-gray-400 text-sm">7-Day Retention</div>
            <div className="text-3xl font-bold text-green-500">{retention.retention7d}%</div>
            <div className="text-gray-500 text-sm mt-2">
              {retention.cohortData.sevenDays.retained} of {retention.cohortData.sevenDays.total} members
            </div>
          </div>
          <div>
            <div className="text-gray-400 text-sm">30-Day Retention</div>
            <div className="text-3xl font-bold text-blue-500">{retention.retention30d}%</div>
            <div className="text-gray-500 text-sm mt-2">
              {retention.cohortData.thirtyDays.retained} of {retention.cohortData.thirtyDays.total} members
            </div>
          </div>
          <div>
            <div className="text-gray-400 text-sm">Churn Rate</div>
            <div className="text-3xl font-bold text-red-500">{retention.churnRate}%</div>
            <div className="text-gray-500 text-sm mt-2">Last 30 days</div>
          </div>
        </div>
      </div>
    </div>
  );
}
