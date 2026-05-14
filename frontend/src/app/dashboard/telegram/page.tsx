'use client';

import { useState, useEffect } from 'react';
import { telegramApi } from '@/lib/api';
import { MessageCircle, Settings, Bell, Activity, RefreshCw, CheckCircle, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';

export default function TelegramBotPage() {
  const [token, setToken] = useState('');
  const [broadcastMsg, setBroadcastMsg] = useState('');
  const [stats, setStats] = useState<any>(null);
  const [configs, setConfigs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [statsData, configData] = await Promise.all([
        telegramApi.getStats(),
        telegramApi.getConfig(),
      ]);
      setStats(statsData);
      setConfigs(Array.isArray(configData) ? configData : []);
    } catch {
      // handle error
    } finally {
      setLoading(false);
    }
  };

  const handleSetToken = async () => {
    if (!token.trim()) return;
    setUpdating(true);
    try {
      await telegramApi.setToken(token);
      toast.success('Bot token updated successfully');
      await loadData();
    } catch {
      toast.error('Failed to update bot token');
    } finally {
      setUpdating(false);
    }
  };

  const handleBroadcast = async () => {
    if (!broadcastMsg.trim()) return;
    setUpdating(true);
    try {
      await telegramApi.broadcast(broadcastMsg);
      toast.success('Broadcast message sent');
      setBroadcastMsg('');
    } catch {
      toast.error('Failed to send broadcast');
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-cdc-600" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Telegram Bot</h1>
          <p className="text-gray-500 text-sm mt-1">Configure and manage your Telegram bot for notifications</p>
        </div>
        <button
          onClick={loadData}
          className="flex items-center gap-2 px-3 py-2 text-sm text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <div className="flex items-center gap-3 mb-2">
            <Activity size={20} className="text-cdc-600" />
            <h3 className="font-semibold text-gray-900">Status</h3>
          </div>
          <div className="flex items-center gap-2">
            {stats?.botRunning ? (
              <>
                <CheckCircle size={16} className="text-green-500" />
                <span className="text-green-600 text-sm font-medium">Running</span>
              </>
            ) : (
              <>
                <AlertCircle size={16} className="text-yellow-500" />
                <span className="text-yellow-600 text-sm font-medium">Not configured</span>
              </>
            )}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <div className="flex items-center gap-3 mb-2">
            <Bell size={20} className="text-cdc-600" />
            <h3 className="font-semibold text-gray-900">Active Subscribers</h3>
          </div>
          <p className="text-2xl font-bold text-gray-900">{stats?.activeSubscribers || 0}</p>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <div className="flex items-center gap-3 mb-2">
            <MessageCircle size={20} className="text-cdc-600" />
            <h3 className="font-semibold text-gray-900">Total Subscribers</h3>
          </div>
          <p className="text-2xl font-bold text-gray-900">{stats?.totalSubscribers || 0}</p>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200">
        <div className="p-5 border-b border-gray-200">
          <div className="flex items-center gap-2">
            <Settings size={18} className="text-cdc-600" />
            <h2 className="font-semibold text-gray-900">Bot Configuration</h2>
          </div>
        </div>
        <div className="p-5 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Telegram Bot Token
            </label>
            <div className="flex gap-2">
              <input
                type="password"
                value={token}
                onChange={(e) => setToken(e.target.value)}
                placeholder="Enter your bot token from @BotFather"
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-cdc-500 focus:border-cdc-500"
              />
              <button
                onClick={handleSetToken}
                disabled={updating || !token.trim()}
                className="px-4 py-2 bg-cdc-600 text-white rounded-lg hover:bg-cdc-700 transition-colors text-sm font-medium disabled:opacity-50"
              >
                {updating ? 'Saving...' : 'Save Token'}
              </button>
            </div>
            <p className="text-xs text-gray-400 mt-1.5">
              Get a token from <a href="https://t.me/BotFather" target="_blank" rel="noopener noreferrer" className="text-cdc-600 hover:underline">@BotFather</a> on Telegram
            </p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200">
        <div className="p-5 border-b border-gray-200">
          <div className="flex items-center gap-2">
            <Bell size={18} className="text-cdc-600" />
            <h2 className="font-semibold text-gray-900">Broadcast Message</h2>
          </div>
        </div>
        <div className="p-5 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Send message to all subscribers
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={broadcastMsg}
                onChange={(e) => setBroadcastMsg(e.target.value)}
                placeholder="Type your broadcast message..."
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-cdc-500 focus:border-cdc-500"
              />
              <button
                onClick={handleBroadcast}
                disabled={updating || !broadcastMsg.trim()}
                className="px-4 py-2 bg-cdc-600 text-white rounded-lg hover:bg-cdc-700 transition-colors text-sm font-medium disabled:opacity-50"
              >
                Send
              </button>
            </div>
          </div>
        </div>
      </div>

      {configs.length > 0 && (
        <div className="bg-white rounded-xl border border-gray-200">
          <div className="p-5 border-b border-gray-200">
            <h2 className="font-semibold text-gray-900">Your Subscriptions</h2>
          </div>
          <div className="p-5">
            <div className="space-y-2">
              {configs.map((cfg: any) => (
                <div key={cfg.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <p className="text-sm font-medium text-gray-900">Chat ID: {cfg.chatId}</p>
                    {cfg.username && <p className="text-xs text-gray-500">@{cfg.username}</p>}
                  </div>
                  <span className={`px-2 py-1 text-xs rounded-full font-medium ${
                    cfg.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'
                  }`}>
                    {cfg.isActive ? 'Active' : 'Inactive'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <div className="bg-blue-50 border border-blue-200 rounded-xl p-5">
        <h3 className="font-semibold text-blue-800 mb-2">Bot Commands</h3>
        <div className="text-sm text-blue-700 space-y-1">
          <p><code className="bg-blue-100 px-1.5 py-0.5 rounded">/start</code> - Welcome message</p>
          <p><code className="bg-blue-100 px-1.5 py-0.5 rounded">/stats</code> - Platform statistics</p>
          <p><code className="bg-blue-100 px-1.5 py-0.5 rounded">/projects</code> - Recent projects</p>
          <p><code className="bg-blue-100 px-1.5 py-0.5 rounded">/project INV-XXX</code> - Project details</p>
          <p><code className="bg-blue-100 px-1.5 py-0.5 rounded">/subscribe your@email.com</code> - Get notifications</p>
          <p><code className="bg-blue-100 px-1.5 py-0.5 rounded">/unsubscribe</code> - Stop notifications</p>
        </div>
      </div>
    </div>
  );
}
