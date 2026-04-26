import { useState } from 'react';
import { useMutation, gql } from '@apollo/client';
import { TOGGLE_STEP } from '../graphql/mutations';

const RELEASE_COUNTS_FRAGMENT = gql`
  fragment ReleaseCounts on Release {
    completedStepsCount
    totalStepsCount
  }
`;

const StepChecklist = ({ releaseId, steps }) => {
  const [pendingStepId, setPendingStepId] = useState(null);

  const [toggleStep] = useMutation(TOGGLE_STEP, {
    update(cache, { data }) {
      if (!data) return;
      const { completed } = data.toggleStep;

      const cacheId = cache.identify({ __typename: 'Release', id: releaseId });
      const current = cache.readFragment({ id: cacheId, fragment: RELEASE_COUNTS_FRAGMENT });
      if (!current) return;

      const newCompleted = completed
        ? current.completedStepsCount + 1
        : Math.max(0, current.completedStepsCount - 1);
      const newStatus = newCompleted === 0 ? 'planned'
        : newCompleted === current.totalStepsCount ? 'done'
        : 'ongoing';

      cache.modify({
        id: cacheId,
        fields: {
          completedStepsCount: () => newCompleted,
          status: () => newStatus,
        },
      });
    },
    onCompleted: () => setPendingStepId(null),
    onError: () => setPendingStepId(null),
  });

  const handleToggle = (releaseStepId, stepId, currentStatus) => {
    if (pendingStepId !== null) return;
    setPendingStepId(releaseStepId);
    toggleStep({
      variables: { releaseId, stepId },
      optimisticResponse: {
        toggleStep: {
          __typename: 'ReleaseStep',
          id: releaseStepId,
          completed: !currentStatus,
          step: steps.find(s => s.step.id === stepId).step
        }
      }
    });
  };

  const sortedSteps = [...steps].sort((a, b) => a.step.orderIndex - b.step.orderIndex);

  return (
    <div className="checklist-container">
      <h3>Release Checklist</h3>
      <div className="checklist">
        {sortedSteps.map(({ id, completed, step }) => (
          <label key={id} className={`checklist-item ${completed ? 'completed' : ''}`}>
            <input
              type="checkbox"
              checked={completed}
              disabled={pendingStepId !== null}
              onChange={() => handleToggle(id, step.id, completed)}
            />
            <span className="step-label">{step.label}</span>
          </label>
        ))}
      </div>
    </div>
  );
};

export default StepChecklist;
