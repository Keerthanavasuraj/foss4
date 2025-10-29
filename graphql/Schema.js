const {
  GraphQLObjectType,
  GraphQLString,
  GraphQLID,
  GraphQLSchema,
  GraphQLList,
  GraphQLNonNull,
  GraphQLInputObjectType,
  GraphQLBoolean,
  GraphQLFloat
} = require('graphql');
const Task = require('../models/Task');
const CommentType = new GraphQLObjectType({
  name: 'Comment',
  fields: () => ({
    user: { type: GraphQLString },
    text: { type: GraphQLString },
    date: { type: GraphQLString }
  })});
const CommentInputType = new GraphQLInputObjectType({
  name: 'CommentInput',
  fields: {
    user: { type: new GraphQLNonNull(GraphQLString) },
    text: { type: new GraphQLNonNull(GraphQLString) },
    date: { type: GraphQLString } // optional, auto-added if missing
  }});
const TaskType = new GraphQLObjectType({
  name: 'Task',
  fields: () => ({
    id: { type: GraphQLID },
    title: { type: GraphQLString },
    description: { type: GraphQLString },
    status: { type: GraphQLString },
    dueDate: { type: GraphQLString },
    priority: { type: GraphQLString },
    tags: { type: new GraphQLList(GraphQLString) },
    estimatedHours: { type: GraphQLFloat },
    createdAt: { type: GraphQLString },
    updatedAt: { type: GraphQLString },
    comments: { type: new GraphQLList(CommentType) } // ✅ expose comments
  })});
const TaskCreateInput = new GraphQLInputObjectType({
  name: 'TaskCreateInput',
  fields: {
    title: { type: new GraphQLNonNull(GraphQLString) },
    description: { type: GraphQLString },
    status: { type: GraphQLString },
    dueDate: { type: GraphQLString },
    priority: { type: GraphQLString },
    tags: { type: new GraphQLList(GraphQLString) },
    estimatedHours: { type: GraphQLFloat },
    comments: { type: new GraphQLList(CommentInputType) } // ✅ allow comments on create
  }});
const TaskUpdateInput = new GraphQLInputObjectType({
  name: 'TaskUpdateInput',
  fields: {
    title: { type: GraphQLString },
    description: { type: GraphQLString },
    status: { type: GraphQLString },
    dueDate: { type: GraphQLString },
    priority: { type: GraphQLString },
    tags: { type: new GraphQLList(GraphQLString) },
    estimatedHours: { type: GraphQLFloat },
    comments: { type: new GraphQLList(CommentInputType) } // ✅ allow updating comments
  }});
const RootQuery = new GraphQLObjectType({
  name: 'RootQueryType',
  fields: {
    task: {
      type: TaskType,
      args: { id: { type: GraphQLID } },
      resolve: async (_, { id }) => await Task.findById(id)},
    tasks: {
      type: new GraphQLList(TaskType),
      args: {
        status: { type: GraphQLString },
        search: { type: GraphQLString }},
      resolve: async (_, { status, search }) => {
        const filter = {};
        if (status) filter.status = status;
        if (search) {
          filter.$or = [
            { title: { $regex: search, $options: 'i' } },
            { description: { $regex: search, $options: 'i' } }
          ];}
        return await Task.find(filter).sort({ createdAt: -1 });
      }} }});
const Mutation = new GraphQLObjectType({
  name: 'Mutation',
  fields: {
    createTask: {
      type: TaskType,
      args: { input: { type: new GraphQLNonNull(TaskCreateInput) } },
      resolve: async (_, { input }) => {
        // auto-add dates for comments
        if (input.comments) {
          input.comments = input.comments.map(c => ({
            ...c,
            date: c.date || new Date().toISOString()
          }));}
        const task = new Task({ ...input });
        return await task.save();
      }},
    updateTask: {
      type: TaskType,
      args: {
        id: { type: new GraphQLNonNull(GraphQLID) },
        input: { type: new GraphQLNonNull(TaskUpdateInput) }
      },
      resolve: async (_, { id, input }) => {
        if (input.comments) {
          input.comments = input.comments.map(c => ({
            ...c,
            date: c.date || new Date().toISOString()
          }));}
        return await Task.findByIdAndUpdate(
          id,
          { $set: input },
          { new: true, runValidators: true }
        ); } },
    patchTaskStatus: {
      type: TaskType,
      args: {
        id: { type: new GraphQLNonNull(GraphQLID) },
        status: { type: new GraphQLNonNull(GraphQLString) }
      },
      resolve: async (_, { id, status }) => {
        const valid = ['TODO', 'IN_PROGRESS', 'DONE'];
        if (!valid.includes(status)) throw new Error('Invalid status');
        return await Task.findByIdAndUpdate(id, { status }, { new: true });
      }},
    deleteTask: {
      type: GraphQLBoolean,
      args: { id: { type: new GraphQLNonNull(GraphQLID) } },
      resolve: async (_, { id }) => {
        const res = await Task.findByIdAndDelete(id);
        return !!res;
      }}}});
module.exports = new GraphQLSchema({
  query: RootQuery,
  mutation: Mutation
});
