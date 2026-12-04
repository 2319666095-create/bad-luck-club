const dialog = document.querySelector('dialog');
const heading = document.querySelector('#heading');
const content = document.querySelector('#content');
let trigger;

export function panel(title, className = '', returnFocus = document.activeElement) {
  if (!dialog.open) trigger = returnFocus;
  heading.textContent = title;
  dialog.className = className;
  content.replaceChildren();
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
  heading.tabIndex = -1;
  heading.focus();
  return content;
}

export function closePanel() {
  if (dialog.open) dialog.close();
}
document.querySelector('#close').onclick = closePanel;
dialog.addEventListener('close', () => {
  if (!dialog.open) trigger?.focus();
});

export function element(tag, text, parent) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  parent?.append(node);
  return node;
}

export function button(parent, label, action) {
  const node = element('button', label, parent);
  node.type = 'button';
  node.className = 'panel-button';
  node.onclick = action;
  return node;
}
