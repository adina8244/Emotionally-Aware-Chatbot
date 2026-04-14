import { useState } from 'react';
import { TabBar } from './components/layout/TabBar';
import { ChatView } from './views/ChatView';
import { MoodView } from './views/MoodView';
import { DEFAULT_CONVERSATION_ID } from './api/config';
import type { Tab } from './types';

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>('chat');
  const [moodRefreshKey, setMoodRefreshKey] = useState(0);

  const handleMoodDataChanged = () => {
    setMoodRefreshKey((prev) => prev + 1);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-rose-50 via-orange-50 to-amber-50 p-4 sm:p-6">
      <div className="mx-auto h-[calc(100vh-2rem)] max-w-3xl overflow-hidden rounded-3xl border border-white/70 bg-white/70 shadow-xl backdrop-blur-sm sm:h-[calc(100vh-3rem)]">
        <header className="border-b border-white/60 px-4 pb-4 pt-5 sm:px-6">
          <div className="mb-4">
            <h1 className="text-xl font-semibold text-stone-700">Solace</h1>
            <p className="text-sm text-stone-400">Your gentle emotionally-aware companion</p>
          </div>
          <TabBar active={activeTab} onChange={setActiveTab} />
        </header>

        <main className="h-[calc(100%-7.5rem)]">
          {activeTab === 'chat' ? (
            <ChatView
              conversationId={DEFAULT_CONVERSATION_ID}
              onMoodDataChanged={handleMoodDataChanged}
            />
          ) : (
            <MoodView
              conversationId={DEFAULT_CONVERSATION_ID}
              refreshKey={moodRefreshKey}
            />
          )}
        </main>
      </div>
    </div>
  );
}
