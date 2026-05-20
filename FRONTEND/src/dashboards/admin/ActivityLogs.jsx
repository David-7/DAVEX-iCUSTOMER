import { useState } from 'react';
import { Shield, Search, Filter } from 'lucide-react';

const ActivityLogs = () => {
  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Shield className="w-6 h-6 text-primary-500" /> Activity Logs
        </h1>
        <p className="text-muted text-sm mt-1">Security monitoring and audit trail</p>
      </div>

      <div className="card">
        <div className="text-center py-12">
          <Shield className="w-16 h-16 text-primary-500/30 mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2">Activity Logging Active</h3>
          <p className="text-muted text-sm max-w-md mx-auto">
            All authentication events, queue actions, ticket updates, and role actions are being logged to the server.
            View detailed logs in the server log files.
          </p>
        </div>
      </div>
    </div>
  );
};

export default ActivityLogs;
