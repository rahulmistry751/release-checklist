const { gql } = require('graphql-tag');

const typeDefs = gql`
  scalar DateTime

  enum ReleaseStatus {
    planned
    ongoing
    done
  }

  type Step {
    id: ID!
    key: String!
    label: String!
    orderIndex: Int!
  }

  type ReleaseStep {
    id: ID!
    step: Step!
    completed: Boolean!
  }

  type Release {
    id: ID!
    name: String!
    releaseDate: DateTime!
    additionalInfo: String
    status: ReleaseStatus!
    steps: [ReleaseStep!]!
    completedStepsCount: Int!
    totalStepsCount: Int!
    createdAt: DateTime!
  }

  type Query {
    releases: [Release!]!
    release(id: ID!): Release
    steps: [Step!]!
  }

  type Mutation {
    createRelease(input: CreateReleaseInput!): Release!
    updateRelease(id: ID!, input: UpdateReleaseInput!): Release!
    deleteRelease(id: ID!): Boolean!
    toggleStep(releaseId: ID!, stepId: ID!): ReleaseStep!
  }

  input CreateReleaseInput {
    name: String!
    releaseDate: DateTime!
    additionalInfo: String
  }

  input UpdateReleaseInput {
    additionalInfo: String
  }
`;

module.exports = typeDefs;
