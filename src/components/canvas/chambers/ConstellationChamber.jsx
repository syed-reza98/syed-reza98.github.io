import { useState, useMemo } from 'react';
import { sound } from '../../../utils/soundEngine';
import { REPOSITORIES } from '../../../data/portfolioData';
import { Layers, Search, ExternalLink, GitFork, Shield, FileCode, CheckCircle2 } from 'lucide-react';

export default function ConstellationChamber({ onExit }) {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  const categories = [
    'All',
    'Featured',
    'Multi-Tenant SaaS',
    'AI & MCP Tooling',
    'Mobile (Flutter)',
    'FinTech & Low-Level Systems',
    'Contributed Forks',
    'Web & Cloud Engineering'
  ];

  const filteredRepos = useMemo(() => {
    return REPOSITORIES.filter(repo => {
      let matchCat = true;
      if (selectedCategory === 'Featured') {
        matchCat = repo.featured;
      } else if (selectedCategory !== 'All') {
        matchCat = repo.category === selectedCategory;
      }

      const q = searchQuery.toLowerCase().trim();
      const matchSearch = !q ||
        (repo.name && repo.name.toLowerCase().includes(q)) ||
        (repo.language && repo.language.toLowerCase().includes(q)) ||
        (repo.description && repo.description.toLowerCase().includes(q)) ||
        (repo.owner && repo.owner.toLowerCase().includes(q));

      return matchCat && matchSearch;
    });
  }, [selectedCategory, searchQuery]);

  return (
    <div className="chamber-viewport-overlay">
      {/* Header Bar */}
      <div className="chamber-header-bar">
        <div className="chamber-title-wrap">
          <span className="chamber-badge" style={{ color: 'var(--purple)' }}>
            <Layers size={14} />
            <span>FULL CODEBASE INDEX // 110 INSPECTED SYSTEMS (95 SOURCE + 15 FORKS)</span>
          </span>
          <h1 className="chamber-main-heading">110 Audited Systems Matrix & Archive</h1>
        </div>
        <button
          className="chamber-exit-btn"
          onClick={() => {
            sound.playWarpTransition();
            onExit();
          }}
        >
          <span>FLY OUT TO CITY [ESC]</span>
        </button>
      </div>

      <div className="chamber-body">
        {/* Intro Metrics Banner */}
        <div className="chamber-card" style={{ borderLeft: '3px solid var(--purple)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
            <p style={{ color: 'var(--text-main)', fontSize: '14px', lineHeight: 1.5, margin: 0, maxWidth: '800px' }}>
              Comprehensive code-level audit spanning <strong>32 repositories in CodeStorm-Hub</strong>, 
              <strong>63 personal repositories under syed-reza98</strong>, and <strong>15 contributed forks</strong>. 
              Search and filter across production architectures:
            </p>
            <div style={{ display: 'flex', gap: '12px' }}>
              <div style={{ background: 'rgba(168, 85, 247, 0.15)', border: '1px solid var(--purple)', padding: '6px 14px', borderRadius: '4px', fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--purple)', fontWeight: 700 }}>
                110 Repos Total
              </div>
              <div style={{ background: 'rgba(0, 242, 254, 0.15)', border: '1px solid var(--border-cyan)', padding: '6px 14px', borderRadius: '4px', fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--cyan)', fontWeight: 700 }}>
                {filteredRepos.length} Matched
              </div>
            </div>
          </div>
        </div>

        {/* Search & Filter Controls */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div style={{ position: 'relative' }}>
            <Search size={16} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', pointerEvents: 'none' }} />
            <input
              type="text"
              placeholder="Search 110 systems by repository name, language, keyword, or architecture..."
              value={searchQuery}
              onChange={(e) => {
                sound.playKeypress();
                setSearchQuery(e.target.value);
              }}
              style={{
                width: '100%',
                padding: '12px 16px 12px 42px',
                background: 'rgba(6, 8, 15, 0.9)',
                border: '1px solid var(--border-cyan)',
                borderRadius: '8px',
                color: 'var(--text-main)',
                fontFamily: 'var(--font-mono)',
                fontSize: '13px',
                outline: 'none',
                boxShadow: '0 4px 20px rgba(0, 0, 0, 0.4)'
              }}
            />
          </div>

          {/* Category Chips */}
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => {
                  sound.playClick();
                  setSelectedCategory(cat);
                }}
                style={{
                  background: selectedCategory === cat ? 'rgba(168, 85, 247, 0.25)' : 'rgba(255, 255, 255, 0.05)',
                  border: `1px solid ${selectedCategory === cat ? 'var(--purple)' : 'var(--border-subtle)'}`,
                  color: selectedCategory === cat ? 'var(--purple)' : 'var(--text-muted)',
                  padding: '6px 12px',
                  borderRadius: '6px',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '11px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  transition: 'all 0.15s ease'
                }}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Repository Grid */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(360px, 1fr))',
          gap: '16px',
          marginTop: '8px'
        }}>
          {filteredRepos.map(repo => (
            <div
              key={repo.id}
              className="chamber-card"
              style={{
                background: 'rgba(8, 11, 20, 0.85)',
                transition: 'transform 0.2s ease, border-color 0.2s ease',
                position: 'relative',
                overflow: 'hidden'
              }}
              onMouseEnter={() => sound.playHover()}
            >
              {/* Card Header */}
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '12px' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span style={{ fontSize: '11px', fontFamily: 'var(--font-mono)', color: repo.owner === 'CodeStorm-Hub' ? 'var(--purple)' : 'var(--cyan)' }}>
                      {repo.owner}
                    </span>
                    <span style={{ color: 'var(--text-dim)', fontSize: '11px' }}>/</span>
                    <span style={{ fontSize: '10px', background: repo.visibility === 'public' ? 'rgba(0, 230, 118, 0.1)' : 'rgba(255, 179, 0, 0.1)', color: repo.visibility === 'public' ? 'var(--emerald)' : 'var(--amber)', padding: '1px 6px', borderRadius: '3px', fontFamily: 'var(--font-mono)' }}>
                      {repo.visibility}
                    </span>
                  </div>
                  <h3 style={{ fontSize: '16px', fontWeight: 800, color: 'var(--text-main)', marginTop: '4px' }}>
                    {repo.name}
                  </h3>
                </div>

                <a
                  href={repo.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => sound.playClick()}
                  style={{
                    color: 'var(--cyan)',
                    padding: '6px',
                    borderRadius: '4px',
                    background: 'rgba(0, 242, 254, 0.08)',
                    display: 'flex',
                    alignItems: 'center'
                  }}
                  title="Open GitHub Repository"
                >
                  <ExternalLink size={14} />
                </a>
              </div>

              {/* Description */}
              <p style={{ fontSize: '12px', color: 'var(--text-muted)', lineHeight: 1.5, margin: '8px 0', minHeight: '36px' }}>
                {repo.description || 'Production architectural implementation.'}
              </p>

              {/* Footer Meta */}
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                paddingTop: '10px',
                borderTop: '1px solid rgba(255, 255, 255, 0.06)',
                fontFamily: 'var(--font-mono)',
                fontSize: '11px'
              }}>
                <span style={{ color: 'var(--text-dim)' }}>
                  Language: <strong style={{ color: 'var(--text-main)' }}>{repo.language}</strong>
                </span>
                <span style={{ color: 'var(--text-dim)' }}>
                  {repo.filesCount ? `${repo.filesCount} files` : 'Modular'}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
