// Theme switch and the copy button. The saved theme is applied in each page's <head>.
const root = document.documentElement;

const themeButton = document.querySelector('.theme');
const isDark = () => (root.dataset.theme ? root.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches);
const label = () => themeButton.setAttribute('aria-label', isDark() ? 'Use light theme' : 'Use dark theme');
label();
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', label);
themeButton.addEventListener('click', () => {
  root.dataset.theme = isDark() ? 'light' : 'dark';
  try { localStorage.setItem('theme', root.dataset.theme); } catch { /* private mode: applies to this page only */ }
  label();
});

const copy = document.querySelector('.copy-mail');
copy?.addEventListener('click', async () => {
  const said = document.querySelector('#copied');
  try {
    await navigator.clipboard.writeText(document.querySelector('.mail').textContent.trim());
    said.textContent = 'Copied';
  } catch {
    said.textContent = 'Couldn’t copy. Select the address instead.';
  }
  setTimeout(() => { said.textContent = ''; }, 4000);
});
