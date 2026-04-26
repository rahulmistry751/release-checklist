import React from 'react';

const ReleaseCard = ({ release, onClick }) => {
  const { name, releaseDate, status, completedStepsCount, totalStepsCount } = release;
  
  const formattedDate = new Date(releaseDate).toLocaleString();
  const progressPercent = totalStepsCount === 0 ? 0 : (completedStepsCount / totalStepsCount) * 100;

  return (
    <div className="release-card" onClick={onClick}>
      <div className="card-header">
        <h3 className="release-name">{name}</h3>
        <span className={`status-badge status-${status.toLowerCase()}`}>
          {status}
        </span>
      </div>
      
      <div className="card-body">
        <div className="release-date">{formattedDate}</div>
        
        <div className="progress-section">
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
    </div>
  );
};

export default ReleaseCard;
