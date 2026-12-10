import React from 'react';
import { INITIAL_TEAM_MEMBERS } from '../data/mockData';
import { Github, Linkedin, ShieldCheck } from 'lucide-react';
import { DecoCorners } from './common/DecoCorners';

export const TeamSection: React.FC = () => {
  const members = INITIAL_TEAM_MEMBERS;

  return (
    <div className="py-8 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-10 animate-fadeIn text-[#e0f4ff]">
      {/* Team Header Sub-Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#00e676]/30 pb-5">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2.5">
            <span className="w-2 h-2 bg-[#00e676] rotate-45" />
            <span className="text-xs font-mono font-bold uppercase tracking-[0.2em] text-[#00e676]">
              Innovators & Project Leads
            </span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-display font-bold text-[#bbf7d0] uppercase tracking-[0.16em]">
            Project Leads & Engineers
          </h2>
          <p className="text-xs sm:text-sm text-[#4a7a9b] font-body max-w-3xl leading-relaxed">
            Dedicated team combining road engineering, smart mapping, and artificial intelligence to make city roads smoother and longer-lasting.
          </p>
        </div>
        <div className="flex items-center gap-3 self-start sm:self-auto">
          <div className="flex items-center gap-2 text-xs font-mono text-[#00e676] bg-[#050d1a] px-4 py-2 border border-[#00e676]/40 uppercase tracking-wider">
            <ShieldCheck className="w-4 h-4 text-[#00e676]" />
            <span>{members.length} Active Contributors</span>
          </div>
        </div>
      </div>

      {/* Team Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
        {members.map((member) => (
          <div
            key={member.id}
            className="deco-panel p-6 flex flex-col justify-between shadow-[0_0_20px_rgba(0,230,118,0.08)] space-y-5 hover:border-[#00e676] hover:shadow-[0_0_25px_rgba(0,230,118,0.25)] transition-all duration-300 group relative"
          >
            <DecoCorners />

            <div className="space-y-4">
              {/* Avatar Frame */}
              <div className="flex items-start justify-between gap-3">
                <div
                  id={`team-avatar-${member.id}`}
                  className="w-20 h-20 sm:w-24 sm:h-24 overflow-hidden border-2 border-[#00e676] bg-white shrink-0 relative transition-all duration-300"
                >
                  <img
                    src={member.avatarUrl}
                    alt={member.name}
                    className="w-full h-full object-cover object-center aspect-square transition-transform duration-300 group-hover:scale-105"
                    referrerPolicy="no-referrer"
                  />
                </div>
              </div>

              {/* Name & Role */}
              <div className="space-y-1">
                <h4 className="font-display font-bold text-[#bbf7d0] text-lg group-hover:text-[#00e676] transition-colors uppercase tracking-wider leading-snug">
                  {member.name}
                </h4>

                <span className="text-xs font-mono text-[#00e676] font-semibold block uppercase tracking-wider">
                  {member.role}
                </span>

                <div className="pt-2">
                  <span className="text-[11px] font-mono text-[#4a7a9b] block bg-[#050d1a] px-2.5 py-1.5 border border-[#00e676]/20 leading-relaxed">
                    <strong className="text-[#00e676] uppercase tracking-wider">Domain:</strong> {member.specialty}
                  </span>
                </div>
              </div>

              {/* Bio */}
              <p className="text-xs text-[#e0f4ff]/80 font-body leading-relaxed line-clamp-4 tracking-wide">
                {member.bio}
              </p>
            </div>

            {/* Card Footer with Social Links and Core Badge */}
            <div className="pt-4 border-t border-[#00e676]/20 flex items-center justify-between text-xs font-mono text-[#4a7a9b]">
              <div className="flex items-center gap-3">
                {member.github && (
                  <a
                    href={member.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#00e676] transition-colors p-1 border border-transparent hover:border-[#00e676]/40"
                    title="GitHub Profile"
                  >
                    <Github className="w-4 h-4" />
                  </a>
                )}
                {member.linkedin && (
                  <a
                    href={member.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#00e676] transition-colors p-1 border border-transparent hover:border-[#00e676]/40"
                    title="LinkedIn Profile"
                  >
                    <Linkedin className="w-4 h-4" />
                  </a>
                )}
              </div>
              <span className="text-[10px] text-[#00e676] bg-[#00e676]/10 px-2 py-0.5 border border-[#00e676]/30 font-bold uppercase tracking-wider">
                Core Architect
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
