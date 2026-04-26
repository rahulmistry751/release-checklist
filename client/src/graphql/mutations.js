import { gql } from '@apollo/client';

export const CREATE_RELEASE = gql`
  mutation CreateRelease($input: CreateReleaseInput!) {
    createRelease(input: $input) {
      id
      name
      releaseDate
      status
      completedStepsCount
      totalStepsCount
    }
  }
`;

export const UPDATE_RELEASE = gql`
  mutation UpdateRelease($id: ID!, $input: UpdateReleaseInput!) {
    updateRelease(id: $id, input: $input) {
      id
      additionalInfo
    }
  }
`;

export const DELETE_RELEASE = gql`
  mutation DeleteRelease($id: ID!) {
    deleteRelease(id: $id)
  }
`;

export const TOGGLE_STEP = gql`
  mutation ToggleStep($releaseId: ID!, $stepId: ID!) {
    toggleStep(releaseId: $releaseId, stepId: $stepId) {
      id
      completed
      step {
        id
        label
        orderIndex
      }
    }
  }
`;
