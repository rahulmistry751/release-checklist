import React, { useState } from 'react';
import { useMutation } from '@apollo/client';
import { CREATE_RELEASE } from '../graphql/mutations';
import { GET_RELEASES } from '../graphql/queries';

const CreateReleaseModal = ({ onClose }) => {
  const [name, setName] = useState('');
  const [releaseDate, setReleaseDate] = useState('');
  const [additionalInfo, setAdditionalInfo] = useState('');

  const [createRelease, { loading }] = useMutation(CREATE_RELEASE, {
    refetchQueries: [{ query: GET_RELEASES }],
    onCompleted: () => {
      onClose();
    }
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name || !releaseDate) return;
    
    // Ensure date is valid format
    createRelease({
      variables: {
        input: {
          name,
          releaseDate: new Date(releaseDate).toISOString(),
          additionalInfo
        }
      }
    });
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Create New Release</h2>
          <button className="btn-close" onClick={onClose}>&times;</button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Name (required)</label>
            <input 
              type="text" 
              value={name} 
              onChange={e => setName(e.target.value)} 
              required 
              placeholder="e.g. v1.2.0 - Spring Update"
            />
          </div>
          
          <div className="form-group">
            <label>Release Date (required)</label>
            <input 
              type="datetime-local" 
              value={releaseDate} 
              onChange={e => setReleaseDate(e.target.value)} 
              required 
            />
          </div>
          
          <div className="form-group">
            <label>Additional Info (optional)</label>
            <textarea 
              value={additionalInfo} 
              onChange={e => setAdditionalInfo(e.target.value)}
              placeholder="Any extra context for this release..."
              rows={4}
            />
          </div>
          
          <div className="modal-footer">
            <button type="button" className="btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn-primary" disabled={loading || !name || !releaseDate}>
              {loading ? 'Creating...' : 'Create Release'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateReleaseModal;
