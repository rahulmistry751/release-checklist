const { GraphQLScalarType } = require('graphql');
const releaseService = require('../services/releaseService');

const DateTimeScalar = new GraphQLScalarType({
  name: 'DateTime',
  serialize: (value) => (value instanceof Date ? value.toISOString() : value),
  parseValue: (value) => new Date(value),
  parseLiteral: (ast) => new Date(ast.value),
});

const resolvers = {
  DateTime: DateTimeScalar,
  Query: {
    releases: () => releaseService.getReleases(),
    release: (_, { id }) => releaseService.getRelease(id),
    steps: () => releaseService.getSteps(),
  },
  Release: {
    status: async (parent) => {
      let { completedStepsCount, totalStepsCount } = parent;
      if (completedStepsCount === undefined || totalStepsCount === undefined) {
        ({ completedStepsCount, totalStepsCount } = await releaseService.getStepCounts(parent.id));
      }
      return releaseService.computeStatus(completedStepsCount, totalStepsCount);
    },
    steps: (parent) =>
      parent._steps ?? releaseService.getStepsForRelease(parent.id),
    completedStepsCount: async (parent) => {
      if (parent.completedStepsCount !== undefined) return parent.completedStepsCount;
      const { completedStepsCount } = await releaseService.getStepCounts(parent.id);
      return completedStepsCount;
    },
    totalStepsCount: async (parent) => {
      if (parent.totalStepsCount !== undefined) return parent.totalStepsCount;
      const { totalStepsCount } = await releaseService.getStepCounts(parent.id);
      return totalStepsCount;
    },
  },
  Mutation: {
    createRelease: (_, { input }) => releaseService.createRelease(input),
    updateRelease: (_, { id, input }) => releaseService.updateRelease(id, input),
    deleteRelease: (_, { id }) => releaseService.deleteRelease(id),
    toggleStep: (_, { releaseId, stepId }) => releaseService.toggleStep(releaseId, stepId),
  }
};

module.exports = resolvers;
