import { gql } from '@apollo/client';

export const GET_RELEASES = gql`
  query GetReleases {
    releases {
      id
      name
      releaseDate
      status
      completedStepsCount
      totalStepsCount
    }
  }
`;

export const GET_RELEASE = gql`
  query GetRelease($id: ID!) {
    release(id: $id) {
      id
      name
      releaseDate
      additionalInfo
      status
      completedStepsCount
      totalStepsCount
      steps {
        id
        completed
        step {
          id
          label
          orderIndex
        }
      }
    }
  }
`;
