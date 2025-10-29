commands

1. Create Task with priority, tags, estimatedHours
mutation {
  createTask(input: {
    title: "Build Authentication Module",
    description: "Implement login and signup with JWT",
    status: "IN_PROGRESS",
    priority: "HIGH",
    tags: ["backend", "urgent"],
    estimatedHours: 8.5
  }) {
    id
    title
    status
    priority
    tags
    estimatedHours
 createdAt}}


2. List tasks including progress
query {
  tasks {
    id
    title
    status
    priority
    estimatedHours}}


3. Update a task with new progress
mutation {
  updateTask(id: " 68cd67ccb94a4e8adb7ffd70 ", input:{	
    title: "Build Authentication Module",
    description: "Implement login + signup with JWT & refresh tokens",
    status: "IN_PROGRESS",
    estimatedHours: 9
  }) {
    id
    title
    status
    updatedAt}} 

4. Add comments to a task
mutation {
  updateTask(id: " 68cd67ccb94a4e8adb7ffd70 ", input: {
    comments: [
      { user: "Keerthana", text: "Started working on login flow" },
      { user: "Teammate", text: "Please review the signup API" }
    ]
  }) {
    id
    title
    comments {
      user
      text
      date}}}

5. Query single task showing tags + comments
query {
  task(id: " 68cd67ccb94a4e8adb7ffd70 ") {
    id
    title
    tags
    priority
    comments {
      user
      text
    }}}
