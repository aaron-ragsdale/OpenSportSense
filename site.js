const menu = document.querySelector('#menu');
const navigation = document.querySelector('#navigation');
function expand(open) {
  menu.setAttribute('aria-expanded', String(open));
  navigation.classList.toggle('open',open);
  menu.textContent = open ? 'Close' : 'Menu';
}
const compactNav = matchMedia('(max-width: 1280px)');
compactNav.addEventListener('change', () => expand(false));
document.querySelector('header').addEventListener('focusout', event => {
  if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) expand(false);
});
menu.onclick = () => expand(!navigation.classList.contains('open'));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && navigation.classList.contains('open')) {
    expand(false);
    menu.focus();
  }
});
document.addEventListener('click',event => {
  if (!menu.contains(event.target) && !navigation.contains(event.target)) expand(false);
});
if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) if (entry.isIntersecting) {
      entry.target.animate?.([{opacity:.4, transform:'translateY(16px)'},{opacity:1,transform:'none'}],{duration:430,easing:'ease-out'});
      observer.unobserve(entry.target);
    }
  });
  document.querySelectorAll('main > .section').forEach(section => observer.observe(section));
}
