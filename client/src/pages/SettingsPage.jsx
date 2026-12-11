import { useEffect, useState } from "react";
import AdminIcon from "../components/AdminIcon.jsx";
import { api } from "../api.js";
import { COMMUNITIES } from "../communities.js";
import { ago } from "../format.js";

const NOTIF_ROWS = [
  { key: "notifyPostReplies", label: "Replies to my posts" },
  { key: "notifyCommentReplies", label: "Replies to my comments" },
  { key: "notifyReportDecisions", label: "Moderator decisions on my reports", note: "Sent when a report you made is reviewed." },
  { key: "notifyContentRemovals", label: "Warnings or removals on my content" },
];

function ModerationAlertSettings() {
  const [threshold, setThreshold] = useState("");
  const [ready, setReady] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    api.getModerationThreshold().then(({ threshold }) => {
      setThreshold(String(threshold));
      setReady(true);
    }).catch(error => setMessage(error.message));
  }, []);

  async function saveThreshold() {
    setSaving(true);
    try {
      await api.saveModerationThreshold(Number(threshold));
      setMessage("Moderation threshold saved.");
    } catch (error) {
      setMessage(error.message);
    } finally {
      setSaving(false);
    }
  }

  const valid = threshold.trim() !== "" && Number(threshold) >= 0 && Number(threshold) <= 1;
  return <section className="panel">
    <h2>Moderation alerts</h2>
    <p>New posts above this score enter the moderation queue as automated reports.</p>
    <label>Report threshold (0 to 1) <input type="number" min="0" max="1" step="any"
      value={threshold} disabled={!ready || saving} onChange={event => setThreshold(event.target.value)} /></label>
    <button type="button" className="button" disabled={!ready || saving || !valid}
      onClick={saveThreshold}>Save moderation threshold</button>
    {message && <p role="status">{message}</p>}
  </section>;
}

export default function SettingsPage({ user, onToast, onProfile, onView, onSavePreferences, onSaveNotifications, onSaveSubscription }) {
  const [profile,setProfile]=useState(null);
  const [form,setForm]=useState({});
  const [error,setError]=useState("");
  const [saving,setSaving]=useState(false);
  const [passwordOpen,setPasswordOpen]=useState(false);
  const [demo,setDemo]=useState({twoStep:true,emailPreview:[false,false,true,true],newsInApp:false,newsEmail:false});
  const updateDemo=(key,value)=>setDemo(d=>({...d,[key]:value}));
  const [notifPrefs,setNotifPrefs]=useState({notifyPostReplies:user.notifyPostReplies!==false,notifyCommentReplies:user.notifyCommentReplies!==false,notifyReportDecisions:user.notifyReportDecisions!==false,notifyContentRemovals:user.notifyContentRemovals!==false});
  const [notifSaving,setNotifSaving]=useState(false);
  async function saveNotifications(){setNotifSaving(true);setError("");try{await onSaveNotifications(notifPrefs);onToast("Notification settings saved.");}catch(err){setError(err.message);}finally{setNotifSaving(false);}}
  const [subSaving,setSubSaving]=useState(false);
  async function toggleSubscription(){setSubSaving(true);setError("");try{await onSaveSubscription(!user.isPremium);onToast(user.isPremium?"Subscription canceled.":"You're now Premium!");}catch(err){setError(err.message);}finally{setSubSaving(false);}}
  const [prefs,setPrefs]=useState({defaultSort:user.defaultSort||"trending",preferredTopics:user.preferredTopics||[],hiddenTopics:user.hiddenTopics||[]});
  const [prefsSaving,setPrefsSaving]=useState(false);
  function togglePreferred(slug){setPrefs(p=>({...p,preferredTopics:p.preferredTopics.includes(slug)?p.preferredTopics.filter(s=>s!==slug):[...p.preferredTopics,slug],hiddenTopics:p.hiddenTopics.filter(s=>s!==slug)}));}
  function toggleHidden(slug){setPrefs(p=>({...p,hiddenTopics:p.hiddenTopics.includes(slug)?p.hiddenTopics.filter(s=>s!==slug):[...p.hiddenTopics,slug],preferredTopics:p.preferredTopics.filter(s=>s!==slug)}));}
  async function savePreferences(){setPrefsSaving(true);setError("");try{await onSavePreferences(prefs);onToast("Feed preferences saved.");}catch(err){setError(err.message);}finally{setPrefsSaving(false);}}
  const previewOnly=()=>onToast('Design preview only — this service is not connected.');
  async function downloadData(){try{const data=await api.get('/profiles/'+encodeURIComponent(user.username));const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='tokertik-profile-data.json';a.click();URL.revokeObjectURL(url);}catch(e){onToast(e.message);}}
  const [supportRequests,setSupportRequests]=useState([]);
  const [supportForm,setSupportForm]=useState({subject:"",message:""});
  const [supportSaving,setSupportSaving]=useState(false);
  const [supportError,setSupportError]=useState("");
  async function loadSupportRequests(){try{setSupportRequests(await api.get("/support/mine"));}catch(e){setSupportError(e.message);}}
  async function submitSupportRequest(){
    if(!supportForm.subject.trim()||!supportForm.message.trim())return;
    setSupportSaving(true);setSupportError("");
    try{
      await api.post("/support",supportForm);
      setSupportForm({subject:"",message:""});
      await loadSupportRequests();
      onToast("Support request submitted.");
    }catch(err){setSupportError(err.message);}
    finally{setSupportSaving(false);}
  }
  const [feedbackForm,setFeedbackForm]=useState({category:"other",message:""});
  const [feedbackSaving,setFeedbackSaving]=useState(false);
  const [feedbackError,setFeedbackError]=useState("");
  async function submitFeedback(){
    if(!feedbackForm.message.trim())return;
    setFeedbackSaving(true);setFeedbackError("");
    try{
      await api.post("/feedback",feedbackForm);
      setFeedbackForm({category:"other",message:""});
      onToast("Thanks for the feedback!");
    }catch(err){setFeedbackError(err.message);}
    finally{setFeedbackSaving(false);}
  }
  async function reopenSupportRequest(id){
    try{
      await api.put(`/support/mine/${id}/reopen`);
      await loadSupportRequests();
      onToast("Support request reopened.");
    }catch(err){onToast(err.message);}
  }
  const [active,setActive]=useState("account");
  useEffect(()=>{api.get(`/profiles/${encodeURIComponent(user.username)}`).then(d=>{setProfile(d.profile);setForm(d.profile);}).catch(e=>setError(e.message));},[user.username]);
  useEffect(()=>{loadSupportRequests();},[]);
  const field=(key,value)=>setForm(f=>({...f,[key]:value}));
  async function save(e){e.preventDefault();setSaving(true);setError("");try{await api.put("/profiles/me",form);setProfile({...form});field("password","");field("currentPassword","");onToast("Account settings saved.");}catch(err){setError(err.message);}finally{setSaving(false);}}
  async function savePrivacy(){setSaving(true);setError("");try{const privacy={showComments:form.showComments,showVotes:form.showVotes,profileVisible:form.profileVisible};await api.put("/profiles/me/privacy",privacy);setProfile(p=>({...p,...privacy}));onToast("Privacy settings saved.");}catch(err){setError(err.message);}finally{setSaving(false);}}
  async function saveCompanyProfile(){setSaving(true);setError("");try{const company={companyName:form.companyName||"",companyWebsite:form.companyWebsite||"",billingEmail:form.billingEmail||""};await api.put("/profiles/me/advertiser",company);setProfile(p=>({...p,...company}));onToast("Company profile saved.");}catch(err){setError(err.message);}finally{setSaving(false);}}
  if(!profile)return <main className="review-page">{error||"Loading settings…"}</main>;
  return <main className="workspace settings-workspace"><aside className="workspace-nav"><h2>Settings</h2>{[["account","♙ Account"],["privacy","◉ Privacy and data"],["feed","≡ Feed and topics"],["notifications","♧ Notifications"],["premium","♛ Premium"],["company","⬡ Company profile"],["support","ⓘ Help and support"],["feedback","✎ Feedback"],["delete","⊖ Delete account"]].map(([id,label])=><a href={`#settings-${id}`} onClick={e=>{e.preventDefault();setActive(id);document.getElementById(id)?.scrollIntoView({behavior:"smooth"});}} className={`${active===id?"active":""} ${id==="delete"?"delete-nav":""} ${id==="support"?"support-nav":""}`} key={id}><AdminIcon name={({account:"users",privacy:"shield",feed:"sliders",notifications:"bell",premium:"crown",company:"megaphone",support:"help",feedback:"edit",delete:"trash"})[id]}/>{label.slice(2)}</a>)}</aside><form className="settings-content" onSubmit={save}><div className="design-preview-note">Design preview: security, Google sign-in, notification delivery, and payment/billing details below are visual demonstrations. No account will be deleted or charged.</div>
    <section id="account" className="panel"><h2><span className="settings-section-icon"><AdminIcon name="users"/></span>Account</h2><p className="fine">Manage your public profile and private sign-in details.</p><div className="settings-grid"><label>Username<input value={profile.username} readOnly/><small>Usernames are managed by your account.</small></label><label>Email<input value={profile.email} readOnly/><small>Used for signing in. Never shown publicly.</small></label><div className="password-summary"><label>Password</label><div className="password-display"><span>••••••••••••</span><button type="button" className="button" onClick={()=>setPasswordOpen(!passwordOpen)}>{passwordOpen?"Close":"Change"}</button></div><small>Change your password securely.</small></div><label>Display name<input value={form.displayName||""} maxLength={60} onChange={e=>field("displayName",e.target.value)}/><small>Shown beside your username.</small></label>{passwordOpen && <><label>Current password<input type="password" autoComplete="current-password" value={form.currentPassword||""} onChange={e=>field("currentPassword",e.target.value)}/></label><label>New password<input type="password" autoComplete="new-password" minLength={10} maxLength={72} value={form.password||""} onChange={e=>field("password",e.target.value)}/><small>Use 10–72 characters.</small></label></>}</div><div className="settings-row"><div><strong>Two-step verification</strong><small>Ask for a code from your authenticator app when signing in on a new device.</small></div><input className="toggle" type="checkbox" aria-label="Preview two-step verification" checked={demo.twoStep} onChange={e=>updateDemo("twoStep",e.target.checked)}/></div><h4>Sign-in methods</h4><div className="settings-grid"><div className="method-box signin-method"><span className="method-icon">✉</span><div><strong>Email and password</strong><small>Primary</small></div><span className="status status-active">Active</span></div><div className="method-box signin-method"><span className="method-icon">⚿</span><div><strong>Google account</strong><small>Preview connection</small></div><button type="button" className="button" onClick={previewOnly}>Disconnect</button></div></div><details className="bio-editor"><summary>Edit profile bio</summary><label>Bio<textarea value={form.bio||""} maxLength={240} onChange={e=>field("bio",e.target.value)}/></label></details>{error && <div className="form-error" role="alert">{error}</div>}<div className="settings-actions"><button type="button" className="button" onClick={()=>setForm({...profile,password:"",currentPassword:""})}>Cancel</button><button className="button green" disabled={saving}>{saving?"Saving…":"Save changes"}</button></div></section>
    <section id="privacy" className="panel"><h2><span className="settings-section-icon"><AdminIcon name="shield"/></span>Privacy and data</h2><p className="fine">Control what others can see and what Tokertik keeps.</p>{user.accountType==="subscribed_user"?<>{[["profileVisible","Show my profile to other users","When off, your profile page isn't viewable by anyone but you."],["showComments","Show my comment history on my profile","When off, only your posts appear on your profile."],["showVotes","Show my total vote count","The number of votes your posts have received."]].map(([key,label,note])=><label className="settings-row" key={key}><span><strong>{label}</strong><small>{note}</small></span><input className="toggle" type="checkbox" checked={!!form[key]} onChange={e=>field(key,e.target.checked)}/></label>)}</>:<p className="settings-callout">ⓘ Privacy controls are available for Subscribed User accounts.</p>}<h4>What Tokertik stores about you</h4><div className="privacy-note"><div className="settings-grid"><p>✓ Account and sign-in details<br/>✓ Posts, comments, votes, and saves<br/>✓ Reports you’ve made<br/>✓ Subscription status</p><p className="not-stored">× Your location<br/>× Browsing history outside Tokertik<br/>× Ad or interest profiles<br/>× Your card number</p></div></div><div className="privacy-buttons"><button type="button" className="button" onClick={downloadData}><AdminIcon name="download"/> Download my data</button><button type="button" className="button" onClick={()=>onView("privacy")}><AdminIcon name="book"/> Read the privacy policy</button>{user.accountType==="subscribed_user"&&<button type="button" className="button save-privacy" disabled={saving} onClick={savePrivacy}>Save privacy settings</button>}</div></section>

    <section id="feed" className="panel"><h2><span className="settings-section-icon"><AdminIcon name="sliders"/></span>Feed and topics</h2><p className="fine">Choose what shows up for you. This never changes how posts are ranked.</p><label className="settings-row"><span><strong>Default feed view</strong><small>What you see when you open Tokertik.</small></span><select value={prefs.defaultSort} onChange={e=>setPrefs(p=>({...p,defaultSort:e.target.value}))}><option value="trending">Trending</option><option value="latest">Latest</option><option value="week">Top this week</option></select></label><h4>Topic filters</h4><p className="control-help">Pick topics to narrow your feed. Leave all off to see everything.</p><div className="settings-chips">{COMMUNITIES.map(c=><button key={c.slug} type="button" aria-pressed={prefs.preferredTopics.includes(c.slug)} className={prefs.preferredTopics.includes(c.slug)?'chosen':''} onClick={()=>togglePreferred(c.slug)}>{prefs.preferredTopics.includes(c.slug)?'✓ ':''}{c.name}</button>)}</div><h4>Hidden topics</h4><p className="control-help">Hide topics you never want to see. These won't appear in your home feed.</p><div className="settings-chips">{COMMUNITIES.map(c=><button key={c.slug} type="button" aria-pressed={prefs.hiddenTopics.includes(c.slug)} className={prefs.hiddenTopics.includes(c.slug)?'hidden-topic':''} onClick={()=>toggleHidden(c.slug)}>{prefs.hiddenTopics.includes(c.slug)?'✕ ':''}{c.name}</button>)}</div><p className="settings-callout">ⓘ Filters only change which topics appear for you. Every post is still ranked the same way for everyone, by votes and how recent it is.</p><div className="settings-actions"><button type="button" className="button save-privacy" disabled={prefsSaving} onClick={savePreferences}>{prefsSaving?"Saving…":"Save feed preferences"}</button></div></section>
    <section id="notifications" className="panel"><h2><span className="settings-section-icon"><AdminIcon name="bell"/></span>Notifications</h2><p className="fine">Pick what you hear about. Email delivery is a design preview and isn't connected yet.</p><div className="notification-head"><span>Notify me about</span><span>In app</span><span>Email</span></div>{NOTIF_ROWS.map(({key,label,note},i)=><div className="notification-row" key={key}><div>{label}{note&&<small>{note}</small>}</div><input aria-label={label+' in app'} className="toggle" type="checkbox" checked={notifPrefs[key]} onChange={e=>setNotifPrefs(p=>({...p,[key]:e.target.checked}))}/><input aria-label={label+' email preview'} className="toggle" type="checkbox" checked={demo.emailPreview[i]} onChange={e=>updateDemo('emailPreview',demo.emailPreview.map((v,j)=>j===i?e.target.checked:v))}/></div>)}<div className="notification-row"><div>Account and security alerts<small>Always on. Includes password changes.</small></div><span className="locked"><AdminIcon name="lock"/></span><span className="locked"><AdminIcon name="lock"/></span></div><div className="notification-row"><div>Tokertik product news</div><input aria-label="Tokertik product news in app preview" className="toggle" type="checkbox" checked={demo.newsInApp} onChange={e=>updateDemo('newsInApp',e.target.checked)}/><input aria-label="Tokertik product news email preview" className="toggle" type="checkbox" checked={demo.newsEmail} onChange={e=>updateDemo('newsEmail',e.target.checked)}/></div><div className="settings-actions"><button type="button" className="button save-privacy" disabled={notifSaving} onClick={saveNotifications}>{notifSaving?"Saving…":"Save notification settings"}</button></div></section>
    <section id="premium" className="panel"><h2><span className="settings-section-icon"><AdminIcon name="crown"/></span>Premium</h2><p className="fine">Your plan and billing.</p><div className="settings-grid billing-grid"><div className="premium-panel method-box"><h3>♛ Premium <span className="plan-pill">{user.isPremium?"Active":"Not subscribed"}</span></h3><p>{user.isPremium?`Member since ${new Date(user.premiumSince).toLocaleDateString()}.`:"Upgrade for an ad-free experience."}</p><ul><li>No ads anywhere on Tokertik</li><li>Custom themes, including dark mode</li><li>Saved topic filter sets</li></ul>{user.accountType==="subscribed_user"?<button type="button" className="button save-privacy" disabled={subSaving} onClick={toggleSubscription}>{subSaving?"Saving…":user.isPremium?"Cancel plan":"Upgrade to Premium"}</button>:<p className="settings-callout">ⓘ Premium subscriptions are available for Subscribed User accounts.</p>}</div><div className="method-box billing-card"><h3>Billing</h3><div><span>Payment method</span><strong>No payment connected</strong></div><div><span>Last payment</span><strong>—</strong></div><div><span>Receipts</span><button type="button" className="text-button" onClick={previewOnly}>View history</button></div><footer><button type="button" className="button" onClick={previewOnly}>Update payment</button></footer></div></div><p className="settings-callout">♧ No payment is collected. Premium status is real and removes ads from your feed; payment-method details above are a design preview only.</p></section>
    <section id="company" className="panel"><h2><span className="settings-section-icon"><AdminIcon name="megaphone"/></span>Company profile</h2><p className="fine">Shown to Tokertik staff reviewing your ad campaigns.</p>{user.accountType==="advertiser"?<><div className="settings-grid"><label>Company name<input value={form.companyName||""} maxLength={120} onChange={e=>field("companyName",e.target.value)}/></label><label>Website<input type="url" placeholder="https://" value={form.companyWebsite||""} onChange={e=>field("companyWebsite",e.target.value)}/></label><label>Billing contact email<input type="email" value={form.billingEmail||""} onChange={e=>field("billingEmail",e.target.value)}/></label></div><div className="settings-actions"><button type="button" className="button save-privacy" disabled={saving} onClick={saveCompanyProfile}>{saving?"Saving…":"Save company profile"}</button></div></>:<p className="settings-callout">ⓘ Company profile is available for Advertiser accounts.</p>}</section>
    <section id="delete" className="panel delete-panel"><div><h2><span className="settings-section-icon"><AdminIcon name="trash"/></span>Delete account</h2><p>Permanently removes your account, posts, comments, and votes. This can’t be undone.</p></div><button type="button" className="button delete-button" onClick={()=>onToast('Design preview only. Account deletion is not connected; your account has not been changed.')}>Delete my account</button></section><section id="support" className="panel support-panel"><h2><span className="settings-section-icon"><AdminIcon name="help"/></span>Help and support</h2><p className="fine">Submit a request and a member of our support team will respond here.</p><button type="button" className="button" onClick={()=>onView("help-center")}>Browse the Help Center</button><div className="settings-grid"><label>Subject<input value={supportForm.subject} maxLength={120} onChange={e=>setSupportForm(f=>({...f,subject:e.target.value}))}/></label><label>Message<textarea value={supportForm.message} maxLength={2000} onChange={e=>setSupportForm(f=>({...f,message:e.target.value}))}/></label></div>{supportError && <div className="form-error" role="alert">{supportError}</div>}<div className="settings-actions"><button type="button" className="button save-privacy" disabled={supportSaving||!supportForm.subject.trim()||!supportForm.message.trim()} onClick={submitSupportRequest}>{supportSaving?"Sending…":"Submit request"}</button></div><h4>Your requests</h4>{!supportRequests.length && <p className="fine">You haven't submitted any requests yet.</p>}{supportRequests.map(r=><article className="profile-report" key={r._id}><span className={`status status-${r.status}`}>{r.status}</span><h3>{r.subject}</h3><p>{r.message}</p>{r.response && <p className="fine">Response: {r.response}</p>}<small>{ago(r.createdAt)}</small>{r.status==="resolved" && <button type="button" className="text-button" onClick={()=>reopenSupportRequest(r._id)}>Reopen</button>}</article>)}<button type="button" className="button" onClick={onProfile}>Back to profile</button></section><section id="feedback" className="panel"><h2><span className="settings-section-icon"><AdminIcon name="edit"/></span>Feedback</h2><p className="fine">Not a problem that needs fixing — just something you want us to know.</p><div className="settings-grid"><label>Category<select value={feedbackForm.category} onChange={e=>setFeedbackForm(f=>({...f,category:e.target.value}))}><option value="bug">Something's not working</option><option value="idea">A feature idea</option><option value="other">Something else</option></select></label><label>Message<textarea value={feedbackForm.message} maxLength={2000} onChange={e=>setFeedbackForm(f=>({...f,message:e.target.value}))}/></label></div>{feedbackError && <div className="form-error" role="alert">{feedbackError}</div>}<div className="settings-actions"><button type="button" className="button save-privacy" disabled={feedbackSaving||!feedbackForm.message.trim()} onClick={submitFeedback}>{feedbackSaving?"Sending…":"Send feedback"}</button></div></section>
    {user.role === "admin" && <ModerationAlertSettings />}
  </form></main>;
}

