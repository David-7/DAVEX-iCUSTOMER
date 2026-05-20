import { useState, useEffect } from 'react';
import { usersAPI } from '../../services/api';
import { useQueue } from '../../hooks/useQueue';
import LoadingSpinner from '../../components/LoadingSpinner';
import { Users, Monitor } from 'lucide-react';

const SupervisorAgents = () => {
  const [agents, setAgents] = useState([]);
  const [loading, setLoading] = useState(true);
  const { queue } = useQueue();

  useEffect(() => {
    usersAPI.getAll({ role: 'support_agent', limit: 50 })
      .then(({ data }) => { setAgents(data.data); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold">Agent Activity</h1>
        <p className="text-muted text-sm mt-1">Monitor support agent performance</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {agents.map((agent) => {
          const agentTickets = queue.filter(t =>
            t.assignedAgent?._id === agent._id || t.assignedAgent === agent._id
          );
          const currentServing = agentTickets.find(t => t.status === 'SERVING');
          const currentCalled = agentTickets.find(t => t.status === 'CALLED');

          return (
            <div key={agent._id} className={`card ${currentServing ? 'border-success/30' : currentCalled ? 'border-primary-500/30' : ''}`}>
              <div className="flex items-center gap-3 mb-4">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center ${currentServing ? 'bg-success/20' : 'bg-primary-500/20'}`}>
                  <span className="font-bold text-sm">{agent.name?.charAt(0)}</span>
                </div>
                <div>
                  <p className="font-semibold">{agent.name}</p>
                  <p className="text-xs text-muted">{agent.systemId} — Desk {agent.deskNumber || 'N/A'}</p>
                </div>
              </div>
              {currentServing ? (
                <div className="p-3 bg-success/10 border border-success/20 rounded-lg">
                  <p className="text-xs text-success font-semibold">SERVING</p>
                  <p className="text-sm mt-1">{currentServing.customerName}</p>
                  <p className="text-xs text-muted font-mono">{currentServing.ticketNo}</p>
                </div>
              ) : currentCalled ? (
                <div className="p-3 bg-primary-500/10 border border-primary-500/20 rounded-lg">
                  <p className="text-xs text-primary-500 font-semibold">CALLED</p>
                  <p className="text-sm mt-1">{currentCalled.customerName}</p>
                  <p className="text-xs text-muted font-mono">{currentCalled.ticketNo}</p>
                </div>
              ) : (
                <div className="p-3 bg-dark-300 rounded-lg">
                  <p className="text-xs text-muted">Available</p>
                </div>
              )}
            </div>
          );
        })}
        {agents.length === 0 && <p className="text-muted col-span-full text-center py-8">No agents found</p>}
      </div>
    </div>
  );
};

export default SupervisorAgents;
