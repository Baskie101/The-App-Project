// Lets TypeScript understand CSS imports used by the web build.
declare module '*.css';
declare module '*.module.css' {
  const classes: { [key: string]: string };
  export default classes;
}
