/**
 * Calculator inputs never stay in the page address, because analytics scripts read the address.
 * A shared link carries them after "#", which browsers do not send to any server. They are moved into
 * the browser's own history entry before any analytics script loads, so reload and Back still work.
 */

const STATE_KEY = 'thakkadiInputs';

interface StoredInputs {
  readonly path: string;
  readonly query: string;
}

function storedInputs(): StoredInputs | null {
  const stored = (window.history.state as Record<string, unknown> | null)?.[STATE_KEY] as StoredInputs | undefined;
  return stored && stored.path === window.location.pathname ? stored : null;
}

/** The current calculator's inputs. The search part only holds the site's own presets, such as worked examples. */
export function readInputs(): URLSearchParams {
  return new URLSearchParams(storedInputs()?.query ?? window.location.search);
}

/** Remember inputs for this history entry. The address does not change. */
export function writeInputs(params: Record<string, string | undefined>): void {
  const query = readInputs();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === '') query.delete(key);
    else query.set(key, value);
  }
  const stored: StoredInputs = { path: window.location.pathname, query: query.toString() };
  window.history.replaceState({ ...window.history.state, [STATE_KEY]: stored }, '');
}

/** A link that reopens the current calculation. */
export function shareLink(): string {
  const { origin, pathname } = window.location;
  const query = readInputs().toString();
  return `${origin}${pathname}${query ? `#${query}` : ''}`;
}

/**
 * Runs in <head>, before analytics. Moves inputs out of the address on the calculator pages, for new "#" links
 * and older "?" links. Campaign tags (utm_*) are kept. A "#" link pasted into an open calculator reloads the page.
 */
export const PRIVATE_LINK_SCRIPT = `(function(){
var K='${STATE_KEY}',P=/^\\/(court-fee|stamp-duty|limitation)-calculator\\/?$/;
function move(){
var l=location,h=l.hash.slice(1),s=history.state||{};
if(!P.test(l.pathname))return false;
var shared=h.indexOf('=')>0,keep=new URLSearchParams(),old=new URLSearchParams();
new URLSearchParams(l.search).forEach(function(v,k){(k.indexOf('utm_')===0?keep:old).append(k,v)});
if(!shared&&!old.toString())return false;
var next=Object.assign({},s);
if(shared||!s[K]||s[K].path!==l.pathname)next[K]={path:l.pathname,query:shared?h:old.toString()};
var q=keep.toString();
history.replaceState(next,'',l.pathname+(q?'?'+q:''));
return shared}
move();
function late(e){if(location.hash.indexOf('=')>0&&move()){e.stopImmediatePropagation();location.reload()}}
addEventListener('popstate',late,true);addEventListener('hashchange',late,true);
})();`;
