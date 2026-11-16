import React, { useState, useEffect, useRef } from 'react';
import { Terminal, ChevronDown, ChevronUp, Trash2, X } from 'lucide-react';
import { TerminalLog as TerminalLogType } from '../../types';
import { DecoCorners } from '../common/DecoCorners';

interface TerminalLogProps {
  logs: TerminalLogType[];
  onClearLogs?: () => void;
  isDocked?: boolean;
  onClose?: () => void;
}

export const TerminalLog: React.FC<TerminalLogProps> = ({
  logs,
  onClearLogs,
  isDocked = false,
  onClose
}) => {
  const [isExpanded, setIsExpanded] = useState(true);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  const getLevelClass = (level: TerminalLogType['level']) => {
    switch (level) {
      case 'alert':
        return 'text-[#991b1b] font-bold';
      case 'warn':
        return 'text-[#00e676] font-semibold';
      case 'success':
        return 'text-[#10B981] font-semibold';
      case 'info':
      default:
        return 'text-[#bbf7d0]';
    }
  };

  const wrapperClass = isDocked
    ? 'w-full pointer-events-auto select-none font-body transition-all'
    : 'absolute bottom-6 left-4 z-20 w-72 md:w-84 pointer-events-auto select-none font-body transition-all';

  return (
    <div className={wrapperClass}>
      <div className="bg-[#0a1628]/95 backdrop-blur-md border border-[#00e676] shadow-[0_0_25px_rgba(0,0,0,0.9)] text-[#e0f4ff] overflow-hidden relative">
        <DecoCorners />

        {/* Header */}
        <div className="flex items-center justify-between px-3.5 py-2.5 bg-[#050d1a] border-b border-[#00e676]/30">
          <div className="flex items-center gap-2 text-xs font-display tracking-[0.15em]">
            <Terminal className="w-3.5 h-3.5 text-[#00e676]" />
            <span className="font-bold text-[#e0f4ff] uppercase">TELEMETRY STREAM</span>
            <span className="text-[10px] text-[#4a7a9b] font-mono">({logs.length})</span>
          </div>

          <div className="flex items-center gap-1.5">
            {onClearLogs && (
              <button
                onClick={onClearLogs}
                className="text-[#4a7a9b] hover:text-[#00e676] p-1 transition-colors cursor-pointer"
                title="Clear console"
                aria-label="Clear Console"
              >
                <Trash2 className="w-3 h-3" />
              </button>
            )}

            {isDocked && onClose ? (
              <button
                onClick={onClose}
                className="text-[#4a7a9b] hover:text-[#00e676] p-1 transition-colors cursor-pointer"
                title="Minimize panel"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            ) : (
              <button
                onClick={() => setIsExpanded(!isExpanded)}
                className="text-[#4a7a9b] hover:text-[#00e676] p-1 transition-colors cursor-pointer"
                aria-label={isExpanded ? "Collapse Console" : "Expand Console"}
              >
                {isExpanded ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
              </button>
            )}
          </div>
        </div>

        {/* Log body */}
        {(isExpanded || isDocked) && (
          <div className={`p-3 ${isDocked ? 'h-64' : 'h-28'} overflow-y-auto space-y-1.5 font-mono text-[11px] scrollbar-thin scrollbar-thumb-[#00e676]`}>
            {logs.length === 0 ? (
              <div className="text-[#4a7a9b] text-center py-4 uppercase text-[10px] tracking-wider">
                Telemetry ticker standing by...
              </div>
            ) : (
              logs.slice(-30).map((log) => (
                <div key={log.id} className="leading-tight flex items-start gap-2">
                  <span className="text-[#4a7a9b] text-[9px] select-none font-mono">
                    [{log.timestamp}]
                  </span>
                  <span className={getLevelClass(log.level)}>{log.message}</span>
                </div>
              ))
            )}
            <div ref={bottomRef} />
          </div>
        )}
      </div>
    </div>
  );
};
