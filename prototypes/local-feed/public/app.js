const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const icon=name=>`<svg aria-hidden="true"><use href="#i-${name}"/></svg>`;
let user=null,sort='trending',query='',posts=[],hasMore=false,requestId=0,searchTimer,toastTimer;
const modal=$('#modal');
async function api(path,options={}) {
  const response=await fetch(`/api${path}`,{...options,headers:{'Content-Type':'application/json',...options.headers}});
  const data=await response.json();if(!response.ok)throw new Error(data.error||'Unable to complete that request.');return data;
}
const send=(path,data={})=>api(path,{method:'POST',body:JSON.stringify(data)});
function toast(message){$('#toast').textContent=message;$('#toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').classList.remove('show'),3500);}
function ago(date){const m=Math.max(1,Math.floor((Date.now()-new Date(date))/60000));return m<60?`${m} minute${m===1?'':'s'} ago`:m<1440?`${Math.floor(m/60)} hour${m<120?'':'s'} ago`:`${Math.floor(m/1440)} day${m<2880?'':'s'} ago`;}
function show(html){$('#modal-content').innerHTML=html;if(!modal.open)modal.showModal();}
function account(){
  $('#account').innerHTML=user?`<span class="user-name" title="${esc(user.username)}">@${esc(user.username)}</span><button class="button" data-action="logout">Log out</button>`:'<button class="button" data-auth="login">Log in</button><button class="button gold" data-auth="signup">Sign up</button>';
  const cta=$('#intro-cta');cta.textContent=user?'Share your first thought':'Create an account';if(user){delete cta.dataset.auth;cta.dataset.action='share';}else{delete cta.dataset.action;cta.dataset.auth='signup';}
}
function postHtml(p,i){return `<article class="post" data-id="${p._id}"><div class="rank">${i+1}</div><div class="post-main"><div class="post-meta"><span class="tag ${p.domain==='Discussion'?'discussion':''}">${p.domain==='Discussion'?'<span class="quote">❞</span>':icon('globe')}${esc(p.domain)}</span><span>by <span class="author">${esc(p.author)}</span>, ${ago(p.createdAt)}</span></div><h2 class="post-title"><button data-open="${p._id}">${esc(p.title)}${p.domain!=='Discussion'?` ${icon('arrow')}`:''}</button></h2>${p.body?`<p class="post-body">${esc(p.body)}</p>`:''}<div class="post-actions"><button data-comments="${p._id}">${icon('chat')}${p.commentCount} comments</button><button data-copy="${p._id}">${icon('link')}Copy link</button><button data-report="${p._id}">${icon('flag')}Report</button></div></div><div class="vote"><button class="${p.myVote===1?'selected':''}" data-vote="1" data-id="${p._id}" aria-label="Upvote: ${esc(p.title)}" aria-pressed="${p.myVote===1}">${icon('up')}</button><strong>${p.score}</strong><button class="${p.myVote===-1?'selected':''}" data-vote="-1" data-id="${p._id}" aria-label="Downvote: ${esc(p.title)}" aria-pressed="${p.myVote===-1}">${icon('down')}</button></div></article>`;}
function render(){
  $('#posts').innerHTML=posts.length?posts.map(postHtml).join(''):`<div class="empty"><h2>${query?'No posts found':'The feed is quiet'}</h2><p>${query?'Try a different word or clear your search.':'Be the first to share something with the community.'}</p>${query?'<button class="button" data-action="clear-search">Clear search</button>':'<button class="button green" data-action="share">Share a post</button>'}</div>`;
  $('#more').hidden=!hasMore;
}
async function load(append=false){
  const n=++requestId;$('#more').disabled=true;
  try{const data=await api(`/posts?sort=${sort}&q=${encodeURIComponent(query)}&offset=${append?posts.length:0}`);if(n!==requestId)return;posts=append?[...posts,...data.posts]:data.posts;hasMore=data.hasMore;render();$('#search-status').textContent=query?`${data.total} result${data.total===1?'':'s'} for “${query}”`:'';}
  catch(e){if(n===requestId)$('#posts').innerHTML=`<div class="empty"><h2>Couldn’t load the feed</h2><p>${esc(e.message)}</p><button class="button" data-action="retry">Try again</button></div>`;}
  finally{if(n===requestId)$('#more').disabled=false;}
}
function auth(mode='signup') {
  const signup=mode==='signup';
  show(`<h2 id="modal-title">${signup?'Join the conversation':'Welcome back'}</h2><p>${signup?'One community. The same feed for everyone.':'Log in to vote, comment, and share a post.'}</p><form id="auth-form"><label for="username">Username</label><input id="username" name="username" required minlength="3" maxlength="24" pattern="[a-zA-Z0-9_]+" autocomplete="username" placeholder="Choose a username"><label for="password">Password</label><input id="password" name="password" type="password" required minlength="8" maxlength="128" autocomplete="${signup?'new-password':'current-password'}" placeholder="At least 8 characters"><div class="form-error" role="alert"></div><button class="button green submit">${signup?'Create account':'Log in'}</button></form><p class="fine">${signup?'Already a member?':'New here?'} <button class="switch-auth" data-auth="${signup?'login':'signup'}">${signup?'Log in':'Create an account'}</button></p>`);
  $('#auth-form').onsubmit=async e=>{e.preventDefault();const form=e.currentTarget,button=form.querySelector('button');button.disabled=true;try{const data=await send(signup?'/signup':'/login',Object.fromEntries(new FormData(form)));user=data.user;account();modal.close();await load();toast(signup?'Welcome to tokertik. Your account is ready.':'You’re logged in.');}catch(err){form.querySelector('.form-error').textContent=err.message;}finally{button.disabled=false;}};
}
function share(){
  if(!user)return auth('signup');
  show(`<h2 id="modal-title">Share something worth a read.</h2><p>A good link, a thoughtful question, or a conversation starter.</p><form id="post-form"><label for="title">Title</label><input id="title" name="title" required minlength="5" maxlength="180" placeholder="What would you like to share?"><label for="url">Link <span class="fine">(optional)</span></label><input id="url" name="url" type="url" placeholder="https://"><label for="body">Your thoughts <span class="fine">(optional)</span></label><textarea id="body" name="body" maxlength="5000" placeholder="Add a little context…"></textarea><p class="fine">Please be civil, avoid spam, and link to original sources.</p><div class="form-error" role="alert"></div><button class="button green submit">Publish post</button></form>`);
  $('#post-form').onsubmit=async e=>{e.preventDefault();const form=e.currentTarget,button=form.querySelector('button');button.disabled=true;try{await send('/posts',Object.fromEntries(new FormData(form)));modal.close();query='';$('#search').value='';changeSort('latest');toast('Your post is live.');}catch(err){form.querySelector('.form-error').textContent=err.message;}finally{button.disabled=false;}};
}
function changeSort(value){sort=value;$$('[data-sort]').forEach(b=>{b.classList.toggle('active',b.dataset.sort===sort);b.setAttribute('aria-selected',String(b.dataset.sort===sort));});load();}
async function detail(id,updateHash=true){
  try{
    const [{post:p},{comments}]=await Promise.all([api(`/posts/${id}`),api(`/posts/${id}/comments`)]);
    if(updateHash)history.replaceState(null,'',`#post-${id}`);
    show(`<h2 id="modal-title">${esc(p.title)}</h2><p class="fine">by ${esc(p.author)} · ${ago(p.createdAt)}</p>${p.body?`<p class="detail-body">${esc(p.body)}</p>`:''}${p.url?`<p><a class="external" href="${esc(p.url)}" target="_blank" rel="noopener noreferrer">Read the original at ${esc(p.domain)} ↗</a></p>`:''}${p.sample?'<p class="fine">Sample post from the reference design. The starting vote and comment totals are illustrative; new votes and comments are saved here.</p>':''}<h3>Conversation</h3><div>${comments.length?comments.map(c=>`<div class="comment"><strong>${esc(c.author)}</strong> <span class="comment-meta">${ago(c.createdAt)}</span><p>${esc(c.body)}</p></div>`).join(''):'<p>No comments here yet. Start the conversation.</p>'}</div>${user?'<form id="comment-form"><label for="comment">Your comment</label><textarea id="comment" name="body" required maxlength="2000" placeholder="Add to the conversation…"></textarea><div class="form-error" role="alert"></div><button class="button green submit">Post comment</button></form>':'<button class="button green" data-auth="login">Log in to comment</button>'}`);
    if(user)$('#comment-form').onsubmit=async e=>{e.preventDefault();const form=e.currentTarget,button=form.querySelector('button');button.disabled=true;try{await send(`/posts/${id}/comments`,Object.fromEntries(new FormData(form)));await detail(id,false);await load();toast('Comment posted.');}catch(err){form.querySelector('.form-error').textContent=err.message;button.disabled=false;}};
  }catch(e){toast(e.message);}
}
function report(id){
  if(!user)return auth('login');
  show('<h2 id="modal-title">Report this post</h2><p>Tell us which community rule this post may break. Reports are saved for review.</p><form id="report-form"><label for="reason">Reason</label><textarea id="reason" name="reason" required minlength="3" maxlength="500" placeholder="Describe the issue…"></textarea><div class="form-error" role="alert"></div><button class="button green submit">Submit report</button></form>');
  $('#report-form').onsubmit=async e=>{e.preventDefault();const f=e.currentTarget,b=f.querySelector('button');b.disabled=true;try{await send(`/posts/${id}/report`,Object.fromEntries(new FormData(f)));modal.close();toast('Report saved for review.');}catch(err){f.querySelector('.form-error').textContent=err.message;b.disabled=false;}};
}
const info={
  ranking:['A feed you can understand.','<p>Everyone sees the same order. Your profile, location, and browsing history never enter the calculation.</p><div class="formula-box">Trending score = votes × 2<sup>− age in hours / 24</sup></div><p>Votes are the starting score plus community upvotes, minus downvotes. Time gradually reduces a post’s trending score, halving its weight every 24 hours.</p><p><strong>Latest</strong> puts the newest posts first. <strong>Top this week</strong> ranks posts from the last seven days by total votes.</p>'],
  about:['One feed. A shared perspective.','<p>Tokertik is a community feed for useful links, thoughtful questions, and good conversations.</p><p>Discover what the community finds interesting, with a ranking system you can inspect and a feed that is the same for everyone.</p>'],
  privacy:['Your privacy','<p>This local version stores your username, password hash, posts, comments, votes, and submitted reports in MongoDB on this computer. A session cookie keeps you logged in.</p><p>There are no advertising trackers or personalized recommendations. Search terms are used only to find posts. External links open their own websites.</p>'],
  terms:['Community terms','<p>Be civil, avoid spam, link to original sources, and report problems instead of retaliating.</p><p>Share only material you have permission to post. This is a local development version for your project, not a public production service.</p>'],
  moderation:['Moderation log','<p>No moderation actions have been recorded.</p><p>Submitted reports are saved privately for review. Reporting a post does not automatically remove it.</p>'],
  help:['A little help getting started.','<p><strong>Read:</strong> choose Trending, Latest, or Top this week. Use the search box to find a title, topic, author, or source.</p><p><strong>Participate:</strong> create an account to vote, share posts, and comment. Click a vote again to undo it.</p><p><strong>Share:</strong> Copy link creates a direct link to a post. This local address works on this computer.</p>']
};
document.addEventListener('click',async e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.auth)return auth(b.dataset.auth);
  if(b.dataset.info){const [title,text]=info[b.dataset.info];return show(`<h2 id="modal-title">${title}</h2>${text}`);}
  if(b.dataset.sort)return changeSort(b.dataset.sort);
  if(b.dataset.open||b.dataset.comments)return detail(b.dataset.open||b.dataset.comments);
  if(b.dataset.report)return report(b.dataset.report);
  if(b.dataset.copy){const link=`${location.origin}/#post-${b.dataset.copy}`;try{await navigator.clipboard.writeText(link);toast('Post link copied.');}catch{show(`<h2 id="modal-title">Copy this link</h2><input readonly value="${esc(link)}" aria-label="Post link">`);}return;}
  if(b.dataset.vote){
    if(!user)return auth('login');const p=posts.find(p=>p._id===b.dataset.id);if(!p)return;const value=Number(b.dataset.vote);b.disabled=true;
    try{const data=await send(`/posts/${p._id}/vote`,{value:p.myVote===value?0:value});Object.assign(p,data.post);render();toast(data.post.myVote?'Vote saved.':'Vote removed.');}catch(err){toast(err.message);b.disabled=false;}return;
  }
  if(b.dataset.action==='share')return share();
  if(b.dataset.action==='logout'){try{await send('/logout');user=null;account();await load();toast('You’re logged out.');}catch(err){toast(err.message);}return;}
  if(b.dataset.action==='clear-search'){query='';$('#search').value='';return load();}
  if(b.dataset.action==='retry')return load();
});
$('.search').onsubmit=e=>e.preventDefault();
$('#search').addEventListener('input',e=>{query=e.target.value.trim();clearTimeout(searchTimer);searchTimer=setTimeout(()=>load(),180);});
$('#more').onclick=()=>load(true);
$('.close').onclick=()=>modal.close();
modal.addEventListener('click',e=>{if(e.target===modal){const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close();}});
modal.addEventListener('close',()=>{if(location.hash.startsWith('#post-'))history.replaceState(null,'',location.pathname);});
$('.tabs').addEventListener('keydown',e=>{if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;e.preventDefault();const tabs=$$('[data-sort]');let index=tabs.indexOf(document.activeElement);index=e.key==='Home'?0:e.key==='End'?tabs.length-1:(index+(e.key==='ArrowRight'?1:-1)+tabs.length)%tabs.length;tabs[index].focus();changeSort(tabs[index].dataset.sort);});
try{user=(await api('/me')).user;account();}catch{}
await load();
if(/^#post-[a-f\d]{24}$/.test(location.hash))detail(location.hash.slice(6),false);
