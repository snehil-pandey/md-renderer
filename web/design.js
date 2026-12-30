// Ivory paper, ink lines, dusty blue, terracotta, soft olive.
module.exports = `
:root{color-scheme:light dark;--bg:#f6f0e2;--fg:#2c2a27;--line:#2c2a2755;--accent:#a6543a;--blue:#56748a;--olive:#737a4c}
@media(prefers-color-scheme:dark){:root{--bg:#1d1c1a;--fg:#efe8d8;--line:#efe8d844;--accent:#d98a6c;--blue:#93b1c6;--olive:#aab27f}}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--fg);font:16px/1.65 Georgia,"Iowan Old Style",serif}
main{max-width:1040px;margin:auto;padding:24px}header{display:flex;justify-content:space-between;flex-wrap:wrap;gap:12px;border-bottom:1px solid var(--line);padding-bottom:12px}
a{color:var(--blue);text-underline-offset:4px}h1{font-weight:400;font-size:clamp(2.4rem,7vw,4.8rem);line-height:1.05;margin:8vh 0 16px}
h1 em{color:var(--accent);text-decoration:underline wavy var(--olive) 2px;text-underline-offset:10px}h2{font-weight:400;font-size:1.9rem;margin-top:56px}
input,select,textarea,button{font:inherit;color:inherit;background:transparent;border:1px solid var(--line);border-radius:3px 9px 4px 8px;padding:10px 12px;max-width:100%}
button{cursor:pointer;box-shadow:2px 2px 0 var(--line)}button:active{transform:translate(2px,2px);box-shadow:none}select option{color:var(--fg);background:var(--bg)}
:focus-visible{outline:2px solid var(--accent);outline-offset:2px}`;
