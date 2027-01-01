# Coding standards

## React Native components

- Give components with several responsibilities their own folder. Keep related
  rendering components, hooks, and styles together.
- Use the main component for layout and orchestration. Extract a distinct UI
  section into a smaller component that receives data and callbacks through props.
- Put stateful behavior in colocated hooks, including derived data, effects, and
  event handlers that coordinate state or refs.
- Keep styles for the component and its local pieces in one colocated
  `ComponentName.styles.ts` file, including theme and layout variants.
