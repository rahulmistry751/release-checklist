import React, { useState, useEffect } from 'react';
import { useQuery, useMutation } from '@apollo/client';
import { GET_RELEASE, GET_RELEASES } from '../graphql/queries';
import { UPDATE_RELEASE, DELETE_RELEASE } from '../graphql/mutations';
import StepChecklist from './StepChecklist';

const ReleaseDetail = ({ id, onBack }) => {
  const { data, loading, error } = useQuery(GET_RELEASE, { variables: { id } });
  const [updateRelease] = useMutation(UPDATE_RELEASE);
  const [deleteRelease] = useMutation(DELETE_RELEASE, {
    refetchQueries: [{ query: GET_RELEASES }],
    onCompleted: () => onBack()
  });

  const [additionalInfo, setAdditionalInfo] = useState('');

  useEffect(() => {
    if (data && data.release) {
      setAdditionalInfo(data.release.additionalInfo || '');
    }
  }, [data]);

  if (loading) return <div className="loading">Loading release details...</div>;
  if (error || !data.release) return <div className="error">Error loading release details.</div>;

  const { name, releaseDate, steps } = data.release;
  const totalStepsCount = steps.length;
  const completedStepsCount = steps.filter(s => s.completed).length;
  const status = completedStepsCount === 0 ? 'planned'
    : completedStepsCount === totalStepsCount ? 'done'
    : 'ongoing';
  const formattedDate = new Date(releaseDate).toLocaleString();
  const progressPercent = totalStepsCount === 0 ? 0 : (completedStepsCount / totalStepsCount) * 100;

  const savedInfo = data.release.additionalInfo || '';
  const hasChanges = additionalInfo !== savedInfo;

  const handleInfoUpdate = () => {
    if (!hasChanges) return;
    updateRelease({ variables: { id, input: { additionalInfo } } });
  };

  const handleDelete = () => {
    if (window.confirm('Are you sure you want to delete this release? This action cannot be undone.')) {
      deleteRelease({ variables: { id } });
    }
  };

  return (
    <div className="release-detail-view">
      <header className="header detail-header">
        <button className="btn-back" onClick={onBack}>&larr; Back to List</button>
        <button className="btn-danger" onClick={handleDelete}>Delete Release</button>
      </header>

      <div className="detail-content">
        <div className="detail-main">
          <div className="title-section">
            <h1 className="release-name-large">{name}</h1>
            <span className={`status-badge status-${status.toLowerCase()}`}>
              {status}
            </span>
          </div>
          
          <div className="release-meta">
            <div className="meta-item">
              <strong>Target Date:</strong> {formattedDate}
            </div>
            <div className="progress-section large">
              <div className="progress-text">
                {completedStepsCount} / {totalStepsCount} steps completed
              </div>
              <div className="progress-bar-container">
                <div 
                  className="progress-bar-fill" 
                  style={{ width: `${progressPercent}%` }}
                ></div>
              </div>
            </div>
          </div>

          <div className="info-section">
            <h3>Additional Info</h3>
            <textarea
              className="info-textarea"
              value={additionalInfo}
              onChange={e => setAdditionalInfo(e.target.value)}
              placeholder="Add release notes or other context here..."
            />
            <button className="btn-primary" onClick={handleInfoUpdate} disabled={!hasChanges}>
              Update
            </button>
          </div>
        </div>

        <div className="detail-sidebar">
          <StepChecklist releaseId={id} steps={steps} />
        </div>
      </div>
    </div>
  );
};

export default ReleaseDetail;
