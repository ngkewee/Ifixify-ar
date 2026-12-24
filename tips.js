// Fixing tips: open the tip in the address (guide.html#tap)
const openTip = () => { const d = document.getElementById(location.hash.slice(1)); if (d && d.tagName === 'DETAILS') { d.open = true; d.scrollIntoView(); } };
addEventListener('hashchange', openTip); openTip();
