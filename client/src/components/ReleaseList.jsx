import React, { useState } from 'react';
import { useQuery } from '@apollo/client';
import { GET_RELEASES } from '../graphql/queries';
import ReleaseCard from './ReleaseCard';
import CreateReleaseModal from './CreateReleaseModal';

const ReleaseList = ({ onSelectRelease }) => {
  const { data, loading, error } = useQuery(GET_RELEASES);
  const [isModalOpen, setIsModalOpen] = useState(false);

  if (loading) return <div className="loading">Loading releases...</div>;
  if (error) return <div className="error">Error loading releases!</div>;

  return (
    <div className="release-list-view">
      <header className="header">
        <h1>Release Dashboard</h1>
        <button className="btn-primary" onClick={() => setIsModalOpen(true)}>
          + New Release
        </button>
      </header>
      
      <div className="release-grid">
        {data.releases.map((release) => (
          <ReleaseCard 
            key={release.id} 
            release={release} 
            onClick={() => onSelectRelease(release.id)} 
          />
        ))}
        {data.releases.length === 0 && (
          <div className="empty-state">No releases found. Create one to get started!</div>
        )}
      </div>

      {isModalOpen && (
        <CreateReleaseModal onClose={() => setIsModalOpen(false)} />
      )}
    </div>
  );
};

export default ReleaseList;
