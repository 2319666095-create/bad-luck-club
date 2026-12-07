// This course-demo host may launch test sessions. Other hosted builds keep the menu hidden.
export function allowsDeveloperPreview(hostname) {
  return ['localhost', '127.0.0.1', '[::1]',
    'bad-luck-club-unified-demo.independentpanel.chatgpt.site'].includes(hostname);
}
