import { useState, useEffect } from 'react';
import { useSocket } from '../../contexts/SocketContext';
import Logo from '../../components/Logo';
import { Monitor, PhoneCall, Users, Wifi, Volume2 } from 'lucide-react';

const ModeratorDisplay = () => {
  const { socket, connected } = useSocket();
  const [display, setDisplay] = useState(null);
  const [mode, setMode] = useState('idle'); // idle, calling, serving
  const [animateKey, setAnimateKey] = useState(0);

  useEffect(() => {
    if (!socket) return;

    socket.emit('join:moderator');

    socket.on('moderator:calling', (data) => {
      setDisplay(data);
      setMode('calling');
      setAnimateKey(prev => prev + 1);
    });

    socket.on('moderator:serving', (data) => {
      setDisplay(data);
      setMode('serving');
      setAnimateKey(prev => prev + 1);
    });

    socket.on('moderator:clear', () => {
      setDisplay(null);
      setMode('idle');
    });

    return () => {
      socket.off('moderator:calling');
      socket.off('moderator:serving');
      socket.off('moderator:clear');
    };
  }, [socket]);

  // Idle state
  if (mode === 'idle' || !display) {
    return (
      <div className="fixed inset-0 bg-dark-400 flex flex-col items-center justify-center">
        <div className="absolute top-6 right-6 flex items-center gap-2">
          <div className={`w-2 h-2 rounded-full ${connected ? 'bg-success animate-pulse' : 'bg-danger'}`} />
          <span className="text-xs text-muted">{connected ? 'Live' : 'Offline'}</span>
        </div>

        <div className="text-center animate-fade-in">
          <Logo size="xl" showTagline />
          <div className="mt-12 flex items-center justify-center gap-3 text-muted">
            <Monitor className="w-8 h-8 animate-pulse-slow" />
            <p className="text-2xl font-light tracking-wider">Queue Display Active</p>
          </div>
          <p className="text-muted/50 mt-4 text-lg">Waiting for announcements...</p>
        </div>

        <div className="absolute bottom-6 text-center">
          <p className="text-muted/30 text-sm">{new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
        </div>
      </div>
    );
  }

  // CALLING state
  if (mode === 'calling') {
    return (
      <div key={animateKey} className="fixed inset-0 bg-dark-400 flex flex-col items-center justify-center overflow-hidden">
        {/* Pulsing background */}
        <div className="absolute inset-0">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-primary-500/5 rounded-full animate-pulse-slow" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary-500/8 rounded-full animate-pulse" />
        </div>

        <div className="absolute top-6 left-6">
          <Logo size="sm" />
        </div>
        <div className="absolute top-6 right-6 flex items-center gap-2">
          <Wifi className="w-4 h-4 text-success animate-pulse" />
        </div>

        <div className="relative z-10 text-center animate-slide-up max-w-4xl px-8">
          {/* Agent info */}
          <div className="mb-8">
            <div className="inline-flex items-center gap-3 bg-primary-500/10 border border-primary-500/30 rounded-2xl px-8 py-4">
              <PhoneCall className="w-8 h-8 text-primary-500 animate-pulse" />
              <div className="text-left">
                <p className="text-lg text-muted">Support Agent</p>
                <p className="text-3xl font-bold text-white">{display.agentName}</p>
              </div>
            </div>
          </div>

          {/* Desk */}
          <div className="mb-10">
            <p className="text-2xl text-muted mb-2">at</p>
            <div className="inline-block bg-primary-500/20 border-2 border-primary-500 rounded-3xl px-16 py-6">
              <p className="text-lg text-primary-300">DESK</p>
              <p className="text-8xl font-black text-primary-500">{display.deskNumber}</p>
            </div>
          </div>

          {/* Customer */}
          <div className="mb-8">
            <p className="text-2xl text-muted mb-3">is calling customer</p>
            <div className="bg-white/5 border border-white/10 rounded-2xl p-8 backdrop-blur-sm">
              <p className="text-6xl font-black text-white tracking-wide animate-pulse-slow">
                {display.customerName}
              </p>
            </div>
          </div>

          {/* Ticket */}
          <div className="inline-flex items-center gap-2 bg-dark-200 rounded-xl px-6 py-3">
            <span className="text-muted text-lg">Ticket:</span>
            <span className="text-primary-500 font-mono text-2xl font-bold">{display.ticketNo}</span>
          </div>

          {/* Volume indicator */}
          <div className="mt-10 flex items-center justify-center gap-2 text-warning animate-pulse">
            <Volume2 className="w-6 h-6" />
            <p className="text-lg font-medium">Please proceed to Desk {display.deskNumber}</p>
          </div>
        </div>
      </div>
    );
  }

  // SERVING state
  if (mode === 'serving') {
    return (
      <div key={animateKey} className="fixed inset-0 bg-dark-400 flex flex-col items-center justify-center overflow-hidden">
        {/* Success glow */}
        <div className="absolute inset-0">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-success/5 rounded-full animate-pulse-slow" />
        </div>

        <div className="absolute top-6 left-6">
          <Logo size="sm" />
        </div>
        <div className="absolute top-6 right-6 flex items-center gap-2">
          <Wifi className="w-4 h-4 text-success animate-pulse" />
        </div>

        <div className="relative z-10 text-center animate-slide-up max-w-4xl px-8">
          {/* NOW SERVING banner */}
          <div className="mb-10">
            <div className="inline-block bg-success/20 border-2 border-success rounded-2xl px-12 py-6">
              <p className="text-5xl font-black text-success tracking-widest">NOW SERVING</p>
            </div>
          </div>

          {/* Customer Name */}
          <div className="mb-10">
            <div className="bg-white/5 border border-white/10 rounded-2xl p-10 backdrop-blur-sm">
              <p className="text-7xl font-black text-white tracking-wide">
                {display.customerName}
              </p>
            </div>
          </div>

          {/* Desk */}
          <div className="inline-block bg-success/10 border border-success/30 rounded-2xl px-16 py-6">
            <p className="text-lg text-success/70">DESK</p>
            <p className="text-7xl font-black text-success">{display.deskNumber}</p>
          </div>

          {/* Ticket info */}
          <div className="mt-8 inline-flex items-center gap-2 bg-dark-200 rounded-xl px-6 py-3">
            <span className="text-muted text-lg">Ticket:</span>
            <span className="text-primary-500 font-mono text-xl font-bold">{display.ticketNo}</span>
          </div>
        </div>
      </div>
    );
  }

  return null;
};

export default ModeratorDisplay;
