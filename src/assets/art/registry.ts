export const asciiArt = import.meta.glob('./*.txt', {
  query: '?raw',
  import: 'default',
  eager: true,
});
