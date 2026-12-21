// AUIBridge main screen. The layout follows the team's "Journey" prototype (Nov 2026).
// All values and actions come from useJourney.js.
import { Fragment, useEffect } from 'react';
import { css } from './css.js';
import UniversityEditor from './UniversityEditor.jsx';
import StaffPanel from './StaffPanel.jsx';
import StudentsPanel from './StudentsPanel.jsx';
import AuiCoursesPanel from './AuiCoursesPanel.jsx';
import { downloadDeadlines } from './calendar.js';

export default function JourneyView({ v }) {
  // Go back to the top of the page when the screen changes
  useEffect(() => {
    const main = document.querySelector('main');
    if (main) main.scrollTop = 0;
  }, [v.title]);

  return (
<div style={css(`height: 100vh; min-height: 800px; display: flex; position: relative; overflow: hidden; background: #F7F7F4; font-family: 'DM Sans', sans-serif; color: #1A1A1A`)}>

<aside style={css(`width: 300px; flex: none; box-sizing: border-box; background: #FFFFFF; border-right: 1px solid #E5E5E0; padding: 28px 24px; display: flex; flex-direction: column; gap: 4px; overflow-y: auto`)}>
<div style={css(`padding: 0 4px 28px`)}>
<div style={css(`font-size: 32px; font-weight: 700; letter-spacing: -1px; color: #1E4D36; line-height: 1.1`)}>AUIBridge</div>
<div style={css(`font-size: 11px; letter-spacing: 1.8px; font-weight: 600; color: #1E4D36; margin-top: 6px`)}>YOUR WORLD, WITHIN REACH</div>
</div>
<div style={css(`font-size: 12px; letter-spacing: 1.8px; color: #5F6368; font-weight: 600; padding: 0 4px 12px`)}>{v.navLabel}</div>
{(v.navItems || []).map((item, item_i) => (<Fragment key={item_i}>
<button type="button" onClick={item.pick} style={css(`display: flex; align-items: center; gap: 14px; width: 100%; min-height: 54px; padding: 8px 12px; border: 0; border-radius: 10px; text-align: left; font-size: 16px; background: ${item.bg}; color: ${item.fg}; font-weight: ${item.fw}`)}>
<span style={css(`width: 34px; height: 34px; flex: none; border-radius: 17px; display: flex; align-items: center; justify-content: center; font-size: 13px; font-weight: 600; background: ${item.cbg}; color: ${item.cfg}; border: 1px solid ${item.cbd}`)}>{item.num}</span>
<span style={css(`flex: 1`)}>{item.label}</span>
</button>
</Fragment>))}
<div style={css(`margin-top: auto; padding: 28px 4px 0; display: flex; flex-direction: column; gap: 6px`)}>
<div style={css(`font-size: 19px; color: #1E4D36`)}>A world of possibilities.</div>
<div style={css(`font-size: 15px; color: #5F6368; line-height: 1.5`)}>One well-planned semester at a time.</div>
</div>
</aside>

<div style={css(`flex: 1; min-width: 0; display: flex; flex-direction: column`)}>
<header style={css(`height: 84px; flex: none; box-sizing: border-box; background: #FFFFFF; border-bottom: 1px solid #E5E5E0; padding: 0 40px; display: flex; align-items: center; gap: 18px; position: relative`)}>
<div style={css(`flex: 1; font-size: 17px; font-weight: 600`)}>Al Akhawayn University</div>
{(v.isStudent) && (<><button type="button" aria-label="Notifications" onClick={v.toggleNotif} style={css(`position: relative; width: 44px; height: 44px; border: 0; border-radius: 22px; background: transparent; display: flex; align-items: center; justify-content: center`)}><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#1A1A1A" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" /><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" /></svg>{(v.hasUnread) && (<><span style={css(`position: absolute; top: 6px; right: 6px; min-width: 18px; height: 18px; border-radius: 9px; background: #1E4D36; color: #FFFFFF; font-size: 11px; display: flex; align-items: center; justify-content: center`)}>{v.unread}</span></>)}</button></>)}
<div style={css(`display: flex; align-items: center; gap: 10px`)}><span style={css(`width: 44px; height: 44px; border-radius: 22px; background: #E6F0EA; color: #1E4D36; display: flex; align-items: center; justify-content: center; font-weight: 600; font-size: 17px`)}>{v.userInitial}</span><div><div style={css(`font-size: 16px; font-weight: 600`)}>{v.userName}</div><div style={css(`font-size: 13px; color: #5F6368`)}>{v.userRole} · <button type="button" onClick={v.logout} style={css(`border: 0; padding: 0; background: transparent; color: #1E4D36; font-size: 13px; text-decoration: underline`)}>Log out</button></div></div></div>
{(v.notifOpen) && (<><div style={css(`position: absolute; top: 76px; right: 40px; width: 360px; z-index: 5; background: #FFFFFF; border: 1px solid #E5E5E0; border-radius: 12px; box-shadow: 0 12px 28px rgba(0,0,0,0.12); padding: 8px 0`)}>
<div style={css(`padding: 10px 16px; font-size: 15px; font-weight: 600`)}>Notifications</div>
{(v.notifs || []).map((item, item_i) => (<Fragment key={item_i}><div style={css(`padding: 10px 16px; border-top: 1px solid #F0F0EC; font-size: 14px; line-height: 1.5`)}>{item.text}</div></Fragment>))}
{(v.noNotifs) && (<><div style={css(`padding: 10px 16px; border-top: 1px solid #F0F0EC; font-size: 14px; color: #5F6368`)}>Nothing new. Decisions from your coordinator and answers from OIP show up here.</div></>)}
</div></>)}
</header>

<main style={css(`flex: 1; overflow-y: auto; box-sizing: border-box; padding: 40px 48px 32px; display: flex; flex-direction: column; gap: 28px`)}>
{(v.error) && (<><div role="alert" style={css(`display: flex; justify-content: space-between; gap: 12px; padding: 14px 18px; border-radius: 12px; background: #FBE2E0; color: #8A1C14; font-size: 15px`)}><span>{v.error}</span><button type="button" onClick={v.clearError} style={css(`border: 0; background: transparent; color: #8A1C14; font-size: 18px`)}>×</button></div></>)}
<div style={css(`display: flex; flex-wrap: wrap; justify-content: space-between; align-items: flex-start; gap: 16px`)}>
<div><h1 style={css(`margin: 0; font-size: 42px; font-weight: 700; letter-spacing: -1px`)}>{v.title}</h1><p style={css(`margin: 10px 0 0; font-size: 17px; color: #5F6368`)}>{v.subtitle}</p></div>
{(v.isStudent) && (<><span style={css(`display: inline-flex; align-items: center; gap: 8px; padding: 12px 16px; background: #FFFFFF; border: 1px solid #E5E5E0; border-radius: 10px; font-size: 15px`)}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#5F6368" strokeWidth="1.8" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4" /></svg>{v.sem}</span></>)}
</div>
{(v.isStudent) && (<><div style={css(`display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 12px`)}>{(v.segs || []).map((item, item_i) => (<Fragment key={item_i}><div style={css(`height: 4px; border-radius: 2px; background: ${item.c}`)}></div></Fragment>))}</div></>)}

{(v.s1) && (<><div style={css(`display: flex; flex-direction: column; gap: 28px`)}>
<div style={css(`background: #1E4D36; border-radius: 16px; padding: 44px 48px; color: #FFFFFF; display: flex; flex-direction: column; gap: 16px`)}>
<div style={css(`font-size: 12px; letter-spacing: 2px; font-weight: 600; color: #CFE3D6`)}>ROOTED AT AUI. READY FOR THE WORLD.</div>
<div style={css(`font-size: 44px; font-weight: 700; line-height: 1.15; letter-spacing: -1px`)}>New places.<br />New perspectives. You.</div>
<div style={css(`font-size: 17px; color: #E6F0EA; max-width: 420px; line-height: 1.5`)}>Let's build an exchange that feels right for you.</div>
</div>
<section style={css(`background: #FFFFFF; border: 1px solid #E5E5E0; border-radius: 16px; padding: 32px; display: flex; flex-direction: column; gap: 22px`)}>
<div><div style={css(`font-size: 26px; font-weight: 700`)}>Let's get to know you</div><div style={css(`font-size: 15px; color: #5F6368; margin-top: 6px`)}>Your profile shapes university suggestions and your application roadmap.</div></div>
<div style={css(`display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 20px 24px`)}>
<div style={css(`display: flex; flex-direction: column; gap: 8px`)}><label htmlFor="fn" style={css(`font-size: 15px; font-weight: 500`)}>First name</label><input id="fn" type="text" value={v.name} onChange={v.onName} style={css(`height: 50px; padding: 0 16px; border: 1px solid #D6D6D0; border-radius: 10px; font-size: 16px`)} /></div>
<div style={css(`display: flex; flex-direction: column; gap: 8px`)}><label htmlFor="mj" style={css(`font-size: 15px; font-weight: 500`)}>Your major</label><select id="mj" value={v.major} onChange={v.onMajor} style={css(`height: 50px; padding: 0 14px; border: 1px solid #D6D6D0; border-radius: 10px; font-size: 16px; background: #FFFFFF`)}><option value="">Choose your major</option>{(v.majorGroups || []).map((g) => (<optgroup key={g.school} label={g.label}>{g.majors.map((m) => <option key={m} value={m}>{m}</option>)}</optgroup>))}</select></div>
<div style={css(`display: flex; flex-direction: column; gap: 8px`)}><label htmlFor="yr" style={css(`font-size: 15px; font-weight: 500`)}>Academic year</label><select id="yr" value={v.year} onChange={v.onYear} style={css(`height: 50px; padding: 0 14px; border: 1px solid #D6D6D0; border-radius: 10px; font-size: 16px; background: #FFFFFF`)}><option>Freshman · Year 1</option><option>Sophomore · Year 2</option><option>Junior · Year 3</option><option>Senior · Year 4</option></select></div>
<div style={css(`display: flex; flex-direction: column; gap: 8px`)}><label htmlFor="se" style={css(`font-size: 15px; font-weight: 500`)}>Preferred exchange semester</label><select id="se" value={v.sem} onChange={v.onSem} style={css(`height: 50px; padding: 0 14px; border: 1px solid #D6D6D0; border-radius: 10px; font-size: 16px; background: #FFFFFF`)}><option>Spring 2027</option><option>Fall 2027</option><option>Spring 2028</option></select></div>
<div style={css(`display: flex; flex-direction: column; gap: 8px`)}><label htmlFor="rg" style={css(`font-size: 15px; font-weight: 500`)}>Preferred region</label><select id="rg" value={v.pRegion} onChange={v.onPRegion} style={css(`height: 50px; padding: 0 14px; border: 1px solid #D6D6D0; border-radius: 10px; font-size: 16px; background: #FFFFFF`)}><option>Anywhere</option><option>Asia</option><option>Europe</option><option>North America</option><option>Latin America</option></select></div>
<div style={css(`display: flex; flex-direction: column; gap: 8px`)}><label htmlFor="gp" style={css(`font-size: 15px; font-weight: 500`)}>Your current GPA (out of 4.0)</label><input id="gp" type="text" value={v.gpa} onChange={v.onGpa} style={css(`height: 50px; padding: 0 16px; border: 1px solid #D6D6D0; border-radius: 10px; font-size: 16px`)} /></div>
<div style={css(`display: flex; flex-direction: column; gap: 8px`)}><label htmlFor="bd" style={css(`font-size: 15px; font-weight: 500`)}>Monthly living budget (MAD)</label><input id="bd" type="text" value={v.budget} onChange={v.onBudget} style={css(`height: 50px; padding: 0 16px; border: 1px solid #D6D6D0; border-radius: 10px; font-size: 16px`)} /></div>
<div style={css(`display: flex; flex-direction: column; gap: 8px`)}><label htmlFor="px" style={css(`font-size: 15px; font-weight: 500`)}>Have you been on an exchange before?</label><select id="px" value={v.past} onChange={v.onPast} style={css(`height: 50px; padding: 0 14px; border: 1px solid #D6D6D0; border-radius: 10px; font-size: 16px; background: #FFFFFF`)}><option>No</option><option>Yes, a bilateral exchange</option><option>Yes, through ISEP</option></select></div>
</div>
<div style={css(`display: flex; flex-direction: column; gap: 10px`)}><div style={css(`font-size: 15px; font-weight: 500`)}>What is your main focus?</div><div style={css(`display: flex; flex-wrap: wrap; gap: 8px`)}>{(v.focus || []).map((item, item_i) => (<Fragment key={item_i}><button type="button" onClick={item.pick} style={css(`height: 44px; padding: 0 18px; border-radius: 22px; font-size: 15px; background: ${item.bg}; color: ${item.fg}; border: 1px solid ${item.bd}`)}>{item.label}</button></Fragment>))}</div></div>
</section>
</div></>)}

{(v.s2) && (<><div style={css(`display: flex; flex-direction: column; gap: 22px`)}>
<div style={css(`display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px`)}>
<div style={css(`display: flex; align-items: center; gap: 14px`)}><span style={css(`width: 52px; height: 52px; border-radius: 12px; background: #E6F0EA; flex: none`)}></span><div><div style={css(`font-size: 17px; font-weight: 600`)}>{v.uniCount} destinations</div><div style={css(`font-size: 14px; color: #5F6368`)}>AUI partner universities</div></div></div>
<div style={css(`display: flex; align-items: center; gap: 14px`)}><span style={css(`width: 52px; height: 52px; border-radius: 12px; background: #E6F0EA; flex: none`)}></span><div><div style={css(`font-size: 17px; font-weight: 600`)}>{v.majorLabel}</div><div style={css(`font-size: 14px; color: #5F6368`)}>Your major</div></div></div>
</div>
<div style={css(`display: flex; gap: 14px`)}><label htmlFor="us" style={css(`position: absolute; left: -9999px`)}>Search universities</label><input id="us" type="text" value={v.uSearch} onChange={v.onUSearch} placeholder="Search university, city, or country" style={css(`flex: 1; height: 56px; padding: 0 18px; border: 1px solid #D6D6D0; border-radius: 12px; font-size: 16px; background: #FFFFFF`)} /><label htmlFor="fr" style={css(`position: absolute; left: -9999px`)}>Region</label><select id="fr" value={v.fRegion} onChange={v.onFRegion} style={css(`width: 220px; height: 56px; padding: 0 14px; border: 1px solid #D6D6D0; border-radius: 12px; font-size: 16px; background: #FFFFFF`)}><option>All regions</option><option>Asia</option><option>Europe</option><option>North America</option><option>Latin America</option></select><label htmlFor="fp" style={css(`position: absolute; left: -9999px`)}>Program</label><select id="fp" value={v.fProg} onChange={v.onFProg} style={css(`width: 220px; height: 56px; padding: 0 14px; border: 1px solid #D6D6D0; border-radius: 12px; font-size: 16px; background: #FFFFFF`)}><option value="All">All programs</option><option value="Bilateral">Bilateral exchange</option><option value="ISEP">ISEP</option><option value="PEL">Planned leave (PEL)</option></select></div>
<div style={css(`display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 14px`)}>
<div style={css(`padding: 18px; background: #FFFFFF; border: 1px solid #E5E5E0; border-radius: 14px; display: flex; flex-direction: column; gap: 8px`)}><div style={css(`font-size: 16px; font-weight: 600`)}>Bilateral exchange</div><div style={css(`font-size: 14px; color: #3C4043; line-height: 1.5`)}>AUI's own partners, through OIP. Three types: full exchange (tuition, housing and meal plan paid to AUI), partial (depends on the university) and tuition only. Tuition follows the partner's tier (+, = or −).</div></div>
<div style={css(`padding: 18px; background: #FFFFFF; border: 1px solid #E5E5E0; border-radius: 14px; display: flex; flex-direction: column; gap: 8px`)}><div style={css(`font-size: 16px; font-weight: 600`)}>ISEP</div><div style={css(`font-size: 14px; color: #3C4043; line-height: 1.5`)}>ISEP universities are listed on the ISEP website. Pick yours there, then add it here.</div><div style={css(`display: flex; flex-wrap: wrap; gap: 8px; margin-top: auto`)}><a href="https://www.isepstudyabroad.org" style={css(`display: inline-flex; align-items: center; height: 40px; padding: 0 14px; border-radius: 8px; border: 1px solid #1E4D36; color: #1E4D36; text-decoration: none; font-size: 14px`)}>Browse ISEP ↗</a><button type="button" onClick={v.addIsep} style={css(`height: 40px; padding: 0 14px; border-radius: 8px; border: 0; background: #1E4D36; color: #FFFFFF; font-size: 14px`)}>Add my ISEP choice</button></div></div>
<div style={css(`padding: 18px; background: #FFFFFF; border: 1px solid #E5E5E0; border-radius: 14px; display: flex; flex-direction: column; gap: 8px`)}><div style={css(`font-size: 16px; font-weight: 600`)}>Planned leave (PEL)</div><div style={css(`font-size: 14px; color: #3C4043; line-height: 1.5`)}>You go as a visiting student and pay the host tuition. Pick a university approved before, or ask OIP to approve a new one.</div><div style={css(`margin-top: auto`)}><button type="button" onClick={v.addPel} style={css(`height: 40px; padding: 0 14px; border-radius: 8px; border: 0; background: #1E4D36; color: #FFFFFF; font-size: 14px`)}>Add a university</button></div></div>
</div>
{(v.addOpen) && (<><section style={css(`background: #FFFFFF; border: 2px solid #1E4D36; border-radius: 16px; padding: 26px; display: flex; flex-direction: column; gap: 16px`)}>
<div><div style={css(`font-size: 22px; font-weight: 700`)}>{v.addTitle}</div><div style={css(`font-size: 14px; color: #5F6368; margin-top: 6px`)}>{v.addNote}</div></div>
<div style={css(`display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 14px`)}>
<div style={css(`display: flex; flex-direction: column; gap: 6px`)}><label htmlFor="an" style={css(`font-size: 14px; font-weight: 500`)}>University name</label><input id="an" type="text" value={v.fName} onChange={v.onFName} style={css(`height: 46px; padding: 0 14px; border: 1px solid #D6D6D0; border-radius: 10px; font-size: 15px`)} /></div>
<div style={css(`display: flex; flex-direction: column; gap: 6px`)}><label htmlFor="ac" style={css(`font-size: 14px; font-weight: 500`)}>City</label><input id="ac" type="text" value={v.fCity} onChange={v.onFCity} style={css(`height: 46px; padding: 0 14px; border: 1px solid #D6D6D0; border-radius: 10px; font-size: 15px`)} /></div>
<div style={css(`display: flex; flex-direction: column; gap: 6px`)}><label htmlFor="ao" style={css(`font-size: 14px; font-weight: 500`)}>Country</label><input id="ao" type="text" value={v.fCountry} onChange={v.onFCountry} style={css(`height: 46px; padding: 0 14px; border: 1px solid #D6D6D0; border-radius: 10px; font-size: 15px`)} /></div>
</div>
<div style={css(`display: flex; flex-direction: column; gap: 6px`)}><label htmlFor="al" style={css(`font-size: 14px; font-weight: 500`)}>Link to the course catalog or syllabi</label><input id="al" type="text" value={v.fLink} onChange={v.onFLink} placeholder="https://" style={css(`height: 46px; padding: 0 14px; border: 1px solid #D6D6D0; border-radius: 10px; font-size: 15px`)} /><span style={css(`font-size: 13px; color: #5F6368`)}>The AI uses it to match your courses.</span></div>
{(v.addIsPel) && (<><div style={css(`display: flex; flex-direction: column; gap: 6px`)}><label htmlFor="ar" style={css(`font-size: 14px; font-weight: 500`)}>Why this university? (for OIP)</label><textarea id="ar" rows="2" value={v.fReason} onChange={v.onFReason} style={css(`padding: 12px 14px; border: 1px solid #D6D6D0; border-radius: 10px; font-size: 15px; resize: vertical`)}></textarea></div></>)}
{(v.hasErr) && (<><div style={css(`font-size: 14px; color: #8A1C14`)}>{v.fErr}</div></>)}
<div style={css(`display: flex; gap: 10px`)}><button type="button" onClick={v.submitAdd} style={css(`height: 46px; padding: 0 22px; border-radius: 10px; border: 0; background: #1E4D36; color: #FFFFFF; font-size: 15px`)}>{v.addBtn}</button><button type="button" onClick={v.cancelAdd} style={css(`height: 46px; padding: 0 22px; border-radius: 10px; border: 1px solid #D6D6D0; background: #FFFFFF; font-size: 15px`)}>Cancel</button></div>
</section></>)}
{(v.pastNote) && (<><div style={css(`padding: 14px 18px; border-radius: 12px; background: #FFF4D6; color: #7A4E00; font-size: 15px; line-height: 1.5`)}>{v.pastText}</div></>)}
<div style={css(`display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 12px; font-size: 13px; color: #5F6368`)}><span style={css(`letter-spacing: 1px`)}>AUI PARTNER UNIVERSITIES · DETAILS CHECKED BY OIP</span><label style={css(`display: flex; align-items: center; gap: 8px; font-size: 14px; color: #1A1A1A`)}><input type="checkbox" checked={!!(v.budgetOnly)} onChange={v.onBudgetOnly} style={css(`width: 18px; height: 18px; accent-color: #1E4D36`)} />Within my {v.budget} MAD budget</label><span>{v.gpaNote}</span></div>
<div style={css(`display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 18px`)}>
{(v.uniCards || []).map((item, item_i) => (<Fragment key={item_i}><article style={css(`background: #FFFFFF; border: 1px solid #E5E5E0; border-radius: 16px; overflow: hidden; display: flex; flex-direction: column`)}>
<div style={css(`height: 120px; box-sizing: border-box; padding: 18px 22px; background: ${item.tile}; display: flex; justify-content: space-between`)}>
<div style={css(`display: flex; flex-direction: column; justify-content: flex-end; font-size: 30px; font-weight: 700; color: #1E4D36`)}>{item.initials}</div>
<div style={css(`display: flex; flex-direction: column; align-items: flex-end; justify-content: space-between`)}><button type="button" aria-label={item.heartLabel} onClick={item.toggle} style={css(`width: 40px; height: 40px; border: 0; border-radius: 20px; background: rgba(255,255,255,0.7); display: flex; align-items: center; justify-content: center`)}><svg width="22" height="22" viewBox="0 0 24 24" fill={item.heartFill} stroke="#1E4D36" strokeWidth="1.8" aria-hidden="true"><path d="M12 21s-7-4.5-9.5-9A5.5 5.5 0 0 1 12 6a5.5 5.5 0 0 1 9.5 6c-2.5 4.5-9.5 9-9.5 9z" /></svg></button><span style={css(`font-size: 14px; color: #1E4D36`)}>{item.region}</span></div>
</div>
<div style={css(`padding: 20px 22px; display: flex; flex-direction: column; gap: 12px; flex: 1`)}>
<div><div style={css(`font-size: 20px; font-weight: 600`)}>{item.name}</div><div style={css(`font-size: 14px; color: #5F6368; margin-top: 4px`)}>{item.city}, {item.country}</div></div>
{(item.hasStatus) && (<><span style={css(`align-self: flex-start; padding: 6px 12px; border-radius: 8px; font-size: 13px; font-weight: 600; background: ${item.stbg}; color: ${item.stfg}`)}>{item.statusLabel}</span></>)}
<div style={css(`display: flex; flex-wrap: wrap; gap: 8px`)}><span style={css(`padding: 5px 10px; border: 1px solid #E5E5E0; border-radius: 6px; font-size: 13px`)}>Min GPA {item.gpa}</span><span style={css(`padding: 5px 10px; border: 1px solid #E5E5E0; border-radius: 6px; font-size: 13px`)}>{item.lang}</span><span style={css(`padding: 5px 10px; border: 1px solid #E5E5E0; border-radius: 6px; font-size: 13px`)}>{item.approvedText}</span></div>
{(item.hasBx) && (<><div style={css(`font-size: 14px; color: #3C4043; line-height: 1.5`)}><b style={css(`font-weight: 600`)}>Bilateral type:</b> {item.bxText}</div></>)}
<div style={css(`display: flex; flex-wrap: wrap; gap: 8px`)}>{(item.progs || []).map((p, p_i) => (<Fragment key={p_i}><span style={css(`padding: 5px 10px; border-radius: 6px; font-size: 13px; font-weight: 600; background: ${p.bg}; color: ${p.fg}`)}>{p.label}</span></Fragment>))}</div>
<div style={css(`display: flex; flex-wrap: wrap; align-items: center; gap: 18px`)}><button type="button" onClick={item.view} style={css(`border: 0; background: transparent; padding: 4px 0; font-size: 15px; color: #1E4D36; font-weight: 500`)}>View course matches →</button><a href={item.url} style={css(`font-size: 15px; color: #1E4D36`)}>{item.urlLabel} ↗</a></div>
<div style={css(`margin-top: auto; padding-top: 14px; border-top: 1px solid #F0F0EC; display: flex; justify-content: space-between; align-items: center`)}><div><span style={css(`font-size: 22px; font-weight: 700`)}>{item.totalText}</span><span style={css(`font-size: 13px; color: #5F6368`)}>{item.perMonth}</span></div><button type="button" onClick={item.toggle} style={css(`height: 40px; padding: 0 16px; border-radius: 8px; font-size: 14px; border: 1px solid #1E4D36; background: ${item.sbg}; color: ${item.sfg}`)}>{item.saveLabel}</button></div>
</div>
</article></Fragment>))}
</div>
{(v.noUnis) && (<><div style={css(`padding: 28px; border: 1px dashed #D6D6D0; border-radius: 14px; text-align: center; color: #5F6368; font-size: 15px`)}>No universities match these filters. Try another region or turn off the budget filter.</div></>)}
</div></>)}

{(v.s3) && (<><div style={css(`display: flex; flex-direction: column; gap: 18px`)}>
{(v.noSaved) && (<><div style={css(`padding: 40px; background: #FFFFFF; border: 1px dashed #D6D6D0; border-radius: 16px; text-align: center; display: flex; flex-direction: column; align-items: center; gap: 14px`)}><div style={css(`font-size: 20px; font-weight: 600`)}>Your shortlist is empty</div><div style={css(`font-size: 15px; color: #5F6368`)}>Shortlist at least one university to compare.</div><button type="button" onClick={v.goDiscover} style={css(`height: 46px; padding: 0 22px; border-radius: 10px; border: 0; background: #1E4D36; color: #FFFFFF; font-size: 15px`)}>Discover universities</button></div></>)}
{(v.hasSaved) && (<><section style={css(`background: #FFFFFF; border: 1px solid #E5E5E0; border-radius: 16px; overflow-x: auto`)}>
<div style={css(`display: grid; grid-template-columns: ${v.cmpCols}; padding: 22px 24px; border-bottom: 1px solid #E5E5E0; min-width: 640px`)}><span style={css(`font-size: 12px; letter-spacing: 1.5px; color: #5F6368; align-self: end`)}>WHAT MATTERS</span>{(v.cmpHead || []).map((item, item_i) => (<Fragment key={item_i}><div style={css(`display: flex; flex-direction: column; gap: 6px`)}><span style={css(`width: 52px; height: 52px; border-radius: 10px; background: ${item.tile}; color: #1E4D36; font-weight: 700; display: flex; align-items: center; justify-content: center`)}>{item.initials}</span><span style={css(`font-size: 18px; font-weight: 600`)}>{item.name}</span><span style={css(`font-size: 13px; color: #5F6368`)}>{item.city}, {item.country}</span><a href={item.url} style={css(`font-size: 14px; color: #1E4D36`)}>Website ↗</a><button type="button" onClick={item.remove} style={css(`align-self: flex-start; border: 0; background: transparent; padding: 4px 0; font-size: 14px; color: #1A1A1A`)}>× Remove</button></div></Fragment>))}</div>
{(v.cmpRows || []).map((row, row_i) => (<Fragment key={row_i}><div style={css(`display: grid; grid-template-columns: ${row.cols}; padding: 16px 24px; border-bottom: 1px solid #F0F0EC; background: ${row.bg}; min-width: 640px`)}><span style={css(`font-size: 15px; color: #5F6368`)}>{row.label}</span>{(row.cells || []).map((cell, cell_i) => (<Fragment key={cell_i}><span style={css(`font-size: ${cell.fs}; font-weight: ${cell.fw}; color: ${cell.c}; line-height: 1.5`)}>{cell.v}</span></Fragment>))}</div></Fragment>))}
<div style={css(`display: grid; grid-template-columns: ${v.cmpCols}; padding: 20px 24px; min-width: 640px`)}><span style={css(`font-size: 15px; color: #5F6368`)}>Your destination</span>{(v.cmpHead || []).map((item, item_i) => (<Fragment key={item_i}><div><button type="button" onClick={item.choose} style={css(`height: 46px; padding: 0 18px; border-radius: 10px; font-size: 15px; border: 1px solid #1E4D36; background: ${item.cbg}; color: ${item.cfg}`)}>{item.chooseLabel}</button></div></Fragment>))}</div>
</section>
<div style={css(`font-size: 13px; color: #5F6368; line-height: 1.5`)}>Costs abroad are illustrative estimates and exclude flights, visa and insurance. AUI amounts use the published AUI fact sheet rates per semester (tuition 50,400 MAD, housing 5,880 MAD, full meal plan 12,100 MAD); your own AUI rate may be different. The total converts MAD at about 10.8 MAD per euro.</div></>)}
</div></>)}

{(v.s4) && (<><div style={css(`display: flex; flex-direction: column; gap: 24px`)}>
<section style={css(`background: #F0F6F2; border: 2px solid #1E4D36; border-radius: 16px; padding: 30px; display: flex; flex-direction: column; gap: 14px`)}>
<div style={css(`font-size: 26px; font-weight: 700`)}>Your exchange course wish list</div>
<label htmlFor="cq" style={css(`font-size: 15px; font-weight: 500`)}>Find an AUI course by code or title</label>
<input id="cq" type="text" value={v.query} onChange={v.onQuery} placeholder="CSC 2302 or Data Structures" style={css(`height: 54px; padding: 0 18px; border: 1px solid #D6D6D0; border-radius: 12px; font-size: 16px; background: #FFFFFF`)} />
{(v.hasSug) && (<><div style={css(`background: #FFFFFF; border: 1px solid #E5E5E0; border-radius: 12px; overflow: hidden`)}>{(v.sugs || []).map((item, item_i) => (<Fragment key={item_i}><div style={css(`display: flex; align-items: center; gap: 14px; padding: 10px 16px; border-top: 1px solid #F0F0EC`)}><span style={css(`width: 92px; font-size: 15px; font-weight: 600`)}>{item.code}</span><span style={css(`flex: 1; font-size: 15px`)}>{item.title}</span>{(item.isApproved) && (<><span style={css(`padding: 4px 10px; border-radius: 6px; background: #DCEFE2; color: #1E4D36; font-size: 12px; font-weight: 600`)}>Approved before at {v.chosenName}</span></>)}<button type="button" onClick={item.add} style={css(`height: 38px; padding: 0 16px; border-radius: 8px; border: 0; background: #1E4D36; color: #FFFFFF; font-size: 14px`)}>Add</button></div></Fragment>))}</div></>)}
{(v.noSug) && (<><div style={css(`font-size: 14px; color: #5F6368`)}>No AUI course matches "{v.query}". Try the code, like CSC 3326.</div></>)}
<div style={css(`display: flex; flex-wrap: wrap; gap: 8px`)}>{(v.wishList || []).map((item, item_i) => (<Fragment key={item_i}><span style={css(`display: inline-flex; align-items: center; gap: 4px; height: 42px; padding: 0 6px 0 16px; border-radius: 21px; background: #FFFFFF; border: 1px solid #1E4D36; color: #1E4D36; font-size: 15px`)}>{item.code} · {item.title}<button type="button" aria-label="Remove course" onClick={item.remove} style={css(`width: 32px; height: 32px; border: 0; border-radius: 16px; background: transparent; color: #1E4D36; font-size: 18px`)}>×</button></span></Fragment>))}</div>
{(v.wishEmpty) && (<><div style={css(`font-size: 14px; color: #5F6368`)}>No courses added for {v.sem}.</div></>)}
<div style={css(`font-size: 13px; color: #5F6368`)}>Matches are suggestions only: your school coordinator makes the official decision.</div>
</section>

<div style={css(`display: flex; flex-wrap: wrap; align-items: center; gap: 14px; padding-bottom: 18px; border-bottom: 1px solid #E5E5E0`)}>
<span style={css(`width: 52px; height: 52px; border-radius: 12px; background: #E6F0EA; flex: none`)}></span>
<div style={css(`flex: 1 1 240px`)}><div style={css(`font-size: 12px; letter-spacing: 1.5px; color: #5F6368`)}>MATCHING COURSES FOR</div><div style={css(`font-size: 19px; font-weight: 600; margin-top: 2px`)}>{v.chosenName}</div></div>
<label htmlFor="dest" style={css(`position: absolute; left: -9999px`)}>Destination</label>
<select id="dest" value={v.chosen} onChange={v.onChosen} style={css(`height: 46px; padding: 0 12px; border: 1px solid #D6D6D0; border-radius: 10px; font-size: 15px; background: #FFFFFF; min-width: 260px`)}><option value="">Choose a university</option>{(v.destOptions || []).map((item, item_i) => (<Fragment key={item_i}><option value={item.id}>{item.name}</option></Fragment>))}</select>
{(v.hasChosen) && (<><label htmlFor="prog" style={css(`position: absolute; left: -9999px`)}>Program</label><select id="prog" value={v.prog} onChange={v.onProg} style={css(`height: 46px; padding: 0 12px; border: 1px solid #D6D6D0; border-radius: 10px; font-size: 15px; background: #FFFFFF`)}>{(v.progOptions || []).map((item, item_i) => (<Fragment key={item_i}><option value={item.id}>{item.name}</option></Fragment>))}</select></>)}
</div>

{(v.chPending) && (<><div style={css(`padding: 14px 18px; border-radius: 12px; background: #FFF4D6; color: #7A4E00; font-size: 15px; line-height: 1.5`)}>OIP hasn't approved {v.chosenName} yet. You can prepare and match your courses, but don't count on it until OIP says yes.</div></>)}
{(v.chRejected) && (<><div style={css(`padding: 14px 18px; border-radius: 12px; background: #FBE2E0; color: #8A1C14; font-size: 15px; line-height: 1.5`)}>OIP did not approve {v.chosenName}. Pick another university.</div></>)}
{(v.noChosen) && (<><div style={css(`padding: 34px; background: #FFFFFF; border: 1px dashed #D6D6D0; border-radius: 16px; text-align: center; font-size: 15px; color: #5F6368`)}>Pick a university above to see courses approved there before and to run AI matching.</div></>)}
{(v.hasChosen) && (<><div style={css(`display: flex; flex-direction: column; gap: 18px`)}>
<div style={css(`display: flex; gap: 6px; border-bottom: 1px solid #E5E5E0`)}>{(v.tabs || []).map((item, item_i) => (<Fragment key={item_i}><button type="button" onClick={item.pick} style={css(`height: 48px; padding: 0 18px; border: 0; background: transparent; font-size: 16px; color: ${item.fg}; font-weight: ${item.fw}; border-bottom: 3px solid ${item.line}`)}>{item.label}</button></Fragment>))}</div>

{(v.tabMatch) && (<><div style={css(`display: flex; flex-direction: column; gap: 14px`)}>
{(v.phaseEdit) && (<><div style={css(`display: flex; flex-direction: column; align-items: center; gap: 14px; padding: 40px; background: #FFFFFF; border: 1px solid #E5E5E0; border-radius: 16px; text-align: center`)}>
<span style={css(`width: 84px; height: 84px; border-radius: 42px; background: #E6F0EA; display: flex; align-items: center; justify-content: center`)}><svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#1E4D36" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z" /><path d="M19 3v4M17 5h4" /></svg></span>
<div style={css(`font-size: 26px`)}>Let's connect your academic journey.</div>
<div style={css(`font-size: 15px; color: #5F6368`)}>Review the assistant's plan, then run it to compare syllabi.</div>
<button type="button" onClick={v.plan} style={css(`height: 50px; padding: 0 26px; border-radius: 10px; border: 0; background: #1E4D36; color: #FFFFFF; font-size: 16px`)}>See the AI's plan</button>
{(v.wishEmpty) && (<><div style={css(`font-size: 14px; color: #92400E`)}>Add at least one course to your wish list first.</div></>)}
</div></>)}
{(v.phasePlan) && (<><div style={css(`padding: 26px; background: #FFFFFF; border: 2px solid #1E4D36; border-radius: 16px; display: flex; flex-direction: column; gap: 14px`)}>
<div style={css(`font-size: 20px; font-weight: 600`)}>Here's what I'll do</div>
<div style={css(`font-size: 16px; line-height: 1.8`)}>1. Check which of your {v.wishCount} courses were approved before at {v.chosenName}<br />2. Search {v.chosenName}'s catalog for courses similar to the others<br />3. Compare their syllabi with the AUI syllabi: topics, learning outcomes and credits<br />4. Show each match and how sure I am</div>
<div style={css(`padding: 12px 16px; border-radius: 10px; background: #F0F6F2; color: #1E4D36; font-size: 15px`)}>I won't approve anything. New matches go to your school coordinator in step 05.</div>
<div style={css(`display: flex; gap: 10px`)}><button type="button" onClick={v.run} disabled={v.matching} style={css(`height: 48px; padding: 0 22px; border-radius: 10px; border: 0; background: #1E4D36; color: #FFFFFF; font-size: 15px`)}>{v.runLabel}</button><button type="button" onClick={v.reset} style={css(`height: 48px; padding: 0 22px; border-radius: 10px; border: 1px solid #D6D6D0; background: #FFFFFF; font-size: 15px`)}>Edit my list</button></div>
</div></>)}
{(v.phaseDone) && (<><div style={css(`display: flex; flex-direction: column; gap: 12px`)}>
{(v.results || []).map((item, item_i) => (<Fragment key={item_i}><div style={css(`display: flex; flex-wrap: wrap; align-items: center; gap: 16px; padding: 18px 22px; background: #FFFFFF; border: 1px solid #E5E5E0; border-radius: 14px`)}>
<div style={css(`flex: 1 1 240px`)}><div style={css(`font-size: 16px; font-weight: 600`)}>{item.code} · {item.title}</div><div style={css(`font-size: 14px; color: #5F6368; margin-top: 4px`)}>{item.partner}</div>{(item.why) && (<><div style={css(`font-size: 13px; color: #3C4043; margin-top: 6px; line-height: 1.5`)}>{item.why}</div></>)}{(item.hasNext) && (<><div style={css(`font-size: 13px; color: #1E4D36; margin-top: 8px; line-height: 1.5; font-weight: 500`)}>{item.next}</div></>)}</div>
<div style={css(`display: flex; flex-direction: column; align-items: flex-end; gap: 4px`)}><span style={css(`padding: 6px 12px; border-radius: 8px; font-size: 13px; font-weight: 600; background: ${item.bg}; color: ${item.fg}`)}>{item.label}</span><span style={css(`font-size: 13px; color: #5F6368`)}>{item.note}</span></div>
</div></Fragment>))}
<div style={css(`display: flex; gap: 10px`)}><button type="button" onClick={v.goReview} style={css(`height: 48px; padding: 0 22px; border-radius: 10px; border: 0; background: #1E4D36; color: #FFFFFF; font-size: 15px`)}>Review and send to coordinator</button><button type="button" onClick={v.reset} style={css(`height: 48px; padding: 0 22px; border-radius: 10px; border: 1px solid #D6D6D0; background: #FFFFFF; font-size: 15px`)}>Run again</button></div>
</div></>)}
</div></>)}

{(v.tabApproved) && (<><div style={css(`display: flex; flex-direction: column; gap: 14px`)}>
<div style={css(`display: flex; flex-wrap: wrap; align-items: center; gap: 12px`)}><label htmlFor="af" style={css(`font-size: 15px`)}>Filter</label><input id="af" type="text" value={v.afilter} onChange={v.onFilter} placeholder="Code or title" style={css(`height: 44px; width: 260px; padding: 0 14px; border: 1px solid #D6D6D0; border-radius: 10px; font-size: 15px; background: #FFFFFF`)} /></div>
{(v.hasApproved) && (<><div style={css(`background: #FFFFFF; border: 1px solid #E5E5E0; border-radius: 14px; overflow: hidden`)}>
<div style={css(`display: grid; grid-template-columns: 1.5fr 1.5fr 1.2fr 110px; padding: 14px 22px; background: #FAFAF7; font-size: 13px; color: #5F6368; font-weight: 600`)}><span>AUI course</span><span>Course at {v.chosenName}</span><span>Approved by</span><span></span></div>
{(v.approvedRows || []).map((item, item_i) => (<Fragment key={item_i}><div style={css(`display: grid; grid-template-columns: 1.5fr 1.5fr 1.2fr 110px; align-items: center; padding: 14px 22px; border-top: 1px solid #F0F0EC; font-size: 15px`)}><span><b style={css(`font-weight: 600`)}>{item.code}</b> {item.title}</span><span>{item.partner}</span><span style={css(`font-size: 14px; color: #5F6368`)}>{item.by}, {item.when}</span><button type="button" onClick={item.add} style={css(`height: 38px; border-radius: 8px; font-size: 14px; border: 1px solid #1E4D36; background: ${item.bbg}; color: ${item.bfg}`)}>{item.btn}</button></div></Fragment>))}
</div></>)}
{(v.noApproved) && (<><div style={css(`padding: 24px; background: #FFFFFF; border: 1px dashed #D6D6D0; border-radius: 14px; font-size: 15px; color: #5F6368`)}>No courses were approved at {v.chosenName} before. Add your courses to the wish list and run AI matching.</div></>)}
</div></>)}
</div></>)}
</div></>)}

{(v.s5) && (<><div style={css(`display: flex; flex-direction: column; gap: 14px`)}>
{(v.reviewEmpty) && (<><div style={css(`padding: 40px; background: #FFFFFF; border: 1px dashed #D6D6D0; border-radius: 16px; text-align: center; display: flex; flex-direction: column; align-items: center; gap: 14px`)}><div style={css(`font-size: 22px`)}>Match your courses first</div><button type="button" onClick={v.goMatch} style={css(`height: 48px; padding: 0 22px; border-radius: 10px; border: 0; background: #1E4D36; color: #FFFFFF; font-size: 15px`)}>Go to course matching →</button></div></>)}
{(v.reviewRows || []).map((item, item_i) => (<Fragment key={item_i}><div style={css(`display: flex; flex-wrap: wrap; align-items: center; gap: 16px; padding: 18px 22px; background: #FFFFFF; border: 1px solid #E5E5E0; border-radius: 14px`)}>
<div style={css(`flex: 1 1 260px`)}><div style={css(`font-size: 16px; font-weight: 600`)}>{item.code} · {item.title}</div><div style={css(`font-size: 14px; color: #5F6368; margin-top: 4px`)}>{item.partner}</div>{(item.hasComment) && (<><div style={css(`font-size: 13px; color: #3C4043; margin-top: 6px`)}><b>Coordinator:</b> {item.comment}</div></>)}</div>
<span style={css(`padding: 6px 12px; border-radius: 8px; font-size: 13px; font-weight: 600; background: ${item.bg}; color: ${item.fg}`)}>{item.status}</span>
{(item.canSend) && (<><button type="button" onClick={item.send} style={css(`height: 42px; padding: 0 16px; border-radius: 10px; border: 0; background: #1E4D36; color: #FFFFFF; font-size: 14px`)}>Send to coordinator</button></>)}
{(item.canPropose && !item.propOpen) && (<><button type="button" onClick={item.openProp} style={css(`height: 42px; padding: 0 16px; border-radius: 10px; border: 1px solid #1E4D36; background: #FFFFFF; color: #1E4D36; font-size: 14px`)}>Propose a course</button></>)}
{(item.hint && !item.propOpen) && (<><div style={css(`flex: 1 1 100%; font-size: 13px; color: #5F6368`)}>{item.hint}</div></>)}
{(item.propOpen) && (<><ProposeForm v={v} code={item.code} /></>)}
</div></Fragment>))}
{(v.hasReview) && (<><div style={css(`padding: 16px 18px; border-radius: 12px; background: #FFFFFF; border: 1px solid #E5E5E0; font-size: 15px; color: #3C4043; line-height: 1.6`)}>Your school coordinator makes the final decision. You'll get a notification when they approve or reject a course.</div></>)}
</div></>)}

{(v.s6) && (<><div style={css(`display: flex; flex-direction: column; gap: 20px`)}>
{(v.noChosen) && (<><div style={css(`padding: 34px; background: #FFFFFF; border: 1px dashed #D6D6D0; border-radius: 16px; display: flex; flex-direction: column; align-items: center; gap: 14px; text-align: center`)}><div style={css(`font-size: 22px`)}>A clear path to your next chapter.</div><div style={css(`font-size: 15px; color: #5F6368`)}>Choose your university to get its deadlines and documents.</div><label htmlFor="dest2" style={css(`position: absolute; left: -9999px`)}>Destination</label><select id="dest2" value={v.chosen} onChange={v.onChosen} style={css(`height: 48px; padding: 0 12px; border: 1px solid #D6D6D0; border-radius: 10px; font-size: 15px; background: #FFFFFF; min-width: 280px`)}><option value="">Choose a university</option>{(v.destOptions || []).map((item, item_i) => (<Fragment key={item_i}><option value={item.id}>{item.name}</option></Fragment>))}</select></div></>)}
{(v.hasChosen) && (<><div style={css(`display: flex; flex-wrap: wrap; gap: 24px; align-items: flex-start`)}>
<section style={css(`flex: 1 1 320px; background: #FFFFFF; border: 1px solid #E5E5E0; border-radius: 16px; padding: 24px; display: flex; flex-direction: column; gap: 4px`)}>
<div style={css(`font-size: 19px; font-weight: 600; margin-bottom: 8px`)}>Deadlines</div>
<div style={css(`font-size: 13px; color: #5F6368; line-height: 1.5`)}>For {v.sem}, based on each university's latest published dates. They can change every year, so check the official page before applying.</div>
{(v.deadlines || []).some((d) => d.t && d.when !== 'Passed') && (
  <button
    type="button"
    onClick={() => downloadDeadlines(v.deadlines)}
    style={css(`align-self: flex-start; height: 40px; padding: 0 14px; margin: 10px 0 4px; border-radius: 8px; border: 1px solid #D6D6D0; background: #FFFFFF; color: #1E4D36; font-size: 14px; font-weight: 600; cursor: pointer`)}
  >
    Add deadlines to my calendar
  </button>
)}
{(v.deadlines || []).map((item, item_i) => (<Fragment key={item_i}><div style={css(`display: flex; gap: 14px; padding: 12px 0; border-bottom: 1px solid #F0F0EC`)}><div style={css(`width: 118px; flex: none`)}><div style={css(`font-size: 14px; font-weight: 600; color: ${item.dc}`)}>{item.date}</div><div style={css(`font-size: 12px; color: ${item.dc}; margin-top: 2px`)}>{item.when}</div></div><div><div style={css(`font-size: 15px`)}>{item.name}</div><div style={css(`font-size: 12px; color: #5F6368; margin-top: 3px`)}>Source: {item.source}</div></div></div></Fragment>))}
</section>
<section style={css(`flex: 1.3 1 400px; background: #FFFFFF; border: 1px solid #E5E5E0; border-radius: 16px; padding: 24px; display: flex; flex-direction: column; gap: 12px`)}>
<div style={css(`display: flex; justify-content: space-between; align-items: baseline`)}><span style={css(`font-size: 19px; font-weight: 600`)}>Documents for {v.chosenName}</span><span style={css(`font-size: 15px; color: #1E4D36; font-weight: 600`)}>{v.docCount}</span></div>
<div style={css(`height: 8px; background: #ECECE6; border-radius: 4px`)}><div style={css(`width: ${v.docPct}; height: 8px; background: #1E4D36; border-radius: 4px`)}></div></div>
<div style={css(`font-size: 13px; color: #5F6368`)}>Made for {v.chosenName} ({v.chosenCountry}) through {v.progName}. It updates if you change university or program.</div>
<div style={css(`display: flex; align-items: center; gap: 10px`)}><label htmlFor="prog2" style={css(`font-size: 14px; color: #5F6368`)}>Program</label><select id="prog2" value={v.prog} onChange={v.onProg} style={css(`height: 40px; padding: 0 10px; border: 1px solid #D6D6D0; border-radius: 8px; font-size: 14px; background: #FFFFFF`)}>{(v.progOptions || []).map((item, item_i) => (<Fragment key={item_i}><option value={item.id}>{item.name}</option></Fragment>))}</select></div>
<div style={css(`border: 1px solid #F0F0EC; border-radius: 12px; overflow: hidden`)}>
{(v.docs || []).map((item, item_i) => (<Fragment key={item_i}><div style={css(`border-top: 1px solid #F0F0EC`)}>
<div style={css(`display: flex; align-items: center; gap: 12px; padding: 10px 14px`)}><input type="checkbox" id={item.cid} checked={!!(item.done)} onChange={item.toggle} style={css(`width: 20px; height: 20px; accent-color: #1E4D36`)} /><label htmlFor={item.cid} style={css(`flex: 1; font-size: 15px; text-decoration: ${item.strike}; color: ${item.color}`)}>{item.name}</label><button type="button" onClick={item.open} style={css(`height: 34px; padding: 0 12px; border-radius: 8px; border: 1px solid #D6D6D0; background: #FFFFFF; font-size: 13px`)}>{item.btn}</button></div>
{(item.isOpen) && (<><div style={css(`margin: 0 14px 12px 46px; padding: 12px 14px; border-radius: 10px; background: #F0F6F2; font-size: 14px; line-height: 1.7; color: #1E4D36`)}>Asked by: {item.from}<br />Where to get it: {item.where}<br />Time needed: {item.time}<br />Tip: {item.tip}</div></>)}
</div></Fragment>))}
</div>
</section>
</div></>)}
</div></>)}

{(v.s7) && (<><div style={css(`display: flex; flex-direction: column; gap: 22px`)}>
<div style={css(`background: #E6F0EA; border-bottom: 3px solid #1E4D36; border-radius: 16px; padding: 34px 40px; display: flex; flex-direction: column; gap: 10px`)}>
<div style={css(`font-size: 12px; letter-spacing: 2px; font-weight: 600; color: #1E4D36`)}>YOUR NEXT CHAPTER</div>
<div style={css(`font-size: 34px; font-weight: 500`)}>{v.dashHeadline}</div>
<div style={css(`font-size: 16px; color: #3C4043`)}>{v.sem} · {v.majorLabel} · {v.year}{v.dashProg}</div>
</div>
<div style={css(`display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 16px`)}>
<button type="button" onClick={v.goReview} style={css(`padding: 20px; border-radius: 14px; border: 1px solid #E5E5E0; background: #FFFFFF; text-align: left`)}><div style={css(`font-size: 22px; font-weight: 700`)}>{v.approvedSummary}</div><div style={css(`font-size: 14px; color: #5F6368; margin-top: 4px`)}>Courses officially approved</div></button>
<button type="button" onClick={v.goRoadmap} style={css(`padding: 20px; border-radius: 14px; border: 1px solid #E5E5E0; background: #FFFFFF; text-align: left`)}><div style={css(`font-size: 22px; font-weight: 700`)}>{v.docPct}</div><div style={css(`font-size: 14px; color: #5F6368; margin-top: 4px`)}>Documents ready</div></button>
<button type="button" onClick={v.goCompare} style={css(`padding: 20px; border-radius: 14px; border: 1px solid #E5E5E0; background: #FFFFFF; text-align: left`)}><div style={css(`font-size: 22px; font-weight: 700`)}>{v.monthly}</div><div style={css(`font-size: 14px; color: #5F6368; margin-top: 4px`)}>Monthly cost abroad (illustrative)</div></button>
</div>
<section style={css(`background: #FFFFFF; border: 1px solid #E5E5E0; border-radius: 16px; padding: 24px; display: flex; flex-direction: column; gap: 10px`)}><div style={css(`font-size: 19px; font-weight: 600`)}>What to do next</div>{(v.todo || []).map((item, item_i) => (<Fragment key={item_i}><button type="button" onClick={item.go} style={css(`display: flex; justify-content: space-between; align-items: center; padding: 14px 16px; border-radius: 10px; border: 1px solid #F0F0EC; background: #FAFAF7; font-size: 15px; text-align: left`)}><span>{item.text}</span><span style={css(`color: #1E4D36`)}>→</span></button></Fragment>))}</section>
</div></>)}

{(v.isCoord && !v.coordCourses) && (<><div style={css(`display: flex; flex-wrap: wrap; gap: 20px; align-items: flex-start`)}>
<section style={css(`flex: 2 1 340px; background: #FFFFFF; border: 1px solid #E5E5E0; border-radius: 16px; overflow: hidden`)}>
{(v.reqList || []).map((item, item_i) => (<Fragment key={item_i}><button type="button" onClick={item.pick} style={css(`display: flex; width: 100%; flex-wrap: wrap; align-items: center; gap: 10px; padding: 16px 20px; border: 0; border-top: 1px solid #F0F0EC; background: ${item.rowBg}; text-align: left`)}><div style={css(`flex: 1 1 200px`)}><div style={css(`font-size: 15px; font-weight: 600`)}>{item.student} · {item.code}</div><div style={css(`font-size: 13px; color: #5F6368; margin-top: 3px`)}>{item.uni} · {item.byStudent ? "Proposed by the student" : "AI match " + item.score}</div></div><span style={css(`padding: 5px 10px; border-radius: 8px; font-size: 12px; font-weight: 600; background: ${item.sbg}; color: ${item.sfg}`)}>{item.statusLabel}</span></button></Fragment>))}
{(v.reqEmpty) && (<><div style={css(`padding: 24px; font-size: 15px; color: #5F6368`)}>Nothing here.</div></>)}
</section>
{(v.hasSel) && (<><section style={css(`flex: 3 1 440px; background: #FFFFFF; border: 1px solid #E5E5E0; border-radius: 16px; padding: 26px; display: flex; flex-direction: column; gap: 16px`)}>
<div><div style={css(`font-size: 22px; font-weight: 600`)}>{v.sel.code} {v.sel.title}</div><div style={css(`font-size: 15px; color: #5F6368; margin-top: 4px`)}>{v.sel.student} wants to take {v.sel.partner} at {v.sel.uni}</div></div>
<div style={css(`display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px`)}>
<div style={css(`padding: 16px; border-radius: 12px; background: #FAFAF7; border: 1px solid #F0F0EC; font-size: 14px; line-height: 1.6`)}><div style={css(`font-size: 12px; letter-spacing: 1px; color: #5F6368`)}>AUI SYLLABUS</div>{v.sel.auiSyllabus}</div>
<div style={css(`padding: 16px; border-radius: 12px; background: #FAFAF7; border: 1px solid #F0F0EC; font-size: 14px; line-height: 1.6`)}><div style={css(`font-size: 12px; letter-spacing: 1px; color: #5F6368`)}>PARTNER SYLLABUS</div>{v.sel.hostSyllabus}</div>
</div>
<div style={css(`padding: 14px 16px; border-radius: 12px; background: #F0F6F2; color: #1E4D36; font-size: 15px; line-height: 1.6`)}>{v.sel.aiLine}</div>
<div style={css(`display: flex; flex-direction: column; gap: 6px`)}><label htmlFor="cc" style={css(`font-size: 14px; color: #5F6368`)}>Comment to the student (optional)</label><textarea id="cc" rows="2" value={v.comment} onChange={v.onComment} style={css(`padding: 12px; border: 1px solid #D6D6D0; border-radius: 10px; font-size: 15px; resize: vertical`)}></textarea></div>
{(v.selPending) && (<><div style={css(`display: flex; gap: 10px`)}><button type="button" onClick={v.approve} style={css(`height: 48px; padding: 0 24px; border-radius: 10px; border: 0; background: #1E4D36; color: #FFFFFF; font-size: 15px`)}>Approve</button><button type="button" onClick={v.reject} style={css(`height: 48px; padding: 0 24px; border-radius: 10px; border: 1px solid #D6D6D0; background: #FFFFFF; font-size: 15px`)}>Reject</button></div></>)}
{(v.selDecided) && (<><div style={css(`display: flex; align-items: center; gap: 12px`)}><span style={css(`padding: 6px 12px; border-radius: 8px; font-size: 13px; font-weight: 600; background: ${v.sel.sbg}; color: ${v.sel.sfg}`)}>{v.sel.statusLabel}</span><button type="button" onClick={v.undo} style={css(`border: 0; background: transparent; color: #1E4D36; font-size: 14px`)}>Undo</button></div></>)}
</section></>)}
</div></>)}

{(v.coordCourses) && (<><AuiCoursesPanel v={v} /></>)}

{(v.isOip) && (<><div style={css(`display: flex; flex-direction: column; gap: 16px`)}>
{(v.oipQ && v.noQuestions) && (<><div style={css(`padding: 24px; background: #FFFFFF; border: 1px dashed #D6D6D0; border-radius: 14px; font-size: 15px; color: #5F6368`)}>No questions waiting. The AI answered everything so far.</div></>)}
{(v.oipQ) && (<><div style={css(`display: flex; flex-direction: column; gap: 14px`)}>
{(v.questions || []).map((item, item_i) => (<Fragment key={item_i}><div style={css(`background: #FFFFFF; border: 1px solid #E5E5E0; border-radius: 16px; padding: 22px; display: flex; flex-direction: column; gap: 12px`)}>
<div style={css(`display: flex; justify-content: space-between; gap: 12px`)}><div><div style={css(`font-size: 17px`)}>"{item.q}"</div><div style={css(`font-size: 13px; color: #5F6368; margin-top: 4px`)}>{item.who} · the AI wasn't sure</div></div>{(item.answered) && (<><span style={css(`align-self: flex-start; padding: 5px 10px; border-radius: 8px; background: #DCEFE2; color: #1E4D36; font-size: 12px; font-weight: 600`)}>Answered</span></>)}</div>
{(item.answered) && (<><div style={css(`padding: 12px 14px; border-radius: 10px; background: #F0F6F2; font-size: 15px; color: #1E4D36`)}>{item.answer}</div></>)}
{(item.open) && (<><div style={css(`display: flex; flex-direction: column; gap: 10px`)}><label htmlFor={item.tid} style={css(`font-size: 14px; color: #5F6368`)}>Your answer</label><textarea id={item.tid} rows="3" value={item.draft} onChange={item.onDraft} style={css(`padding: 12px; border: 1px solid #D6D6D0; border-radius: 10px; font-size: 15px; resize: vertical`)}></textarea>
<label style={css(`display: flex; align-items: center; gap: 8px; font-size: 14px`)}><input type="checkbox" checked={!!(item.teach)} onChange={item.onTeach} style={css(`width: 18px; height: 18px; accent-color: #1E4D36`)} />Add this answer to the AI so it knows next time</label>
<div><button type="button" onClick={item.send} style={css(`height: 46px; padding: 0 22px; border-radius: 10px; border: 0; background: #1E4D36; color: #FFFFFF; font-size: 15px`)}>Send to student</button></div></div></>)}
</div></Fragment>))}
</div></>)}
{(v.oipR) && (<><div style={css(`display: flex; flex-direction: column; gap: 14px`)}>
{(v.uniReqs || []).map((item, item_i) => (<Fragment key={item_i}><div style={css(`background: #FFFFFF; border: 1px solid #E5E5E0; border-radius: 16px; padding: 22px; display: flex; flex-direction: column; gap: 12px`)}>
<div style={css(`display: flex; justify-content: space-between; gap: 12px`)}><div><div style={css(`font-size: 19px; font-weight: 600`)}>{item.name}</div><div style={css(`font-size: 14px; color: #5F6368; margin-top: 4px`)}>{item.place} · asked by {item.student} for planned leave</div></div><span style={css(`align-self: flex-start; padding: 5px 10px; border-radius: 8px; font-size: 12px; font-weight: 600; background: ${item.sbg}; color: ${item.sfg}`)}>{item.statusLabel}</span></div>
<div style={css(`font-size: 15px; line-height: 1.6`)}><b style={css(`font-weight: 600`)}>Student's reason:</b> {item.reason}<br /><b style={css(`font-weight: 600`)}>Catalog:</b> {item.link}</div>
<div style={css(`padding: 12px 14px; border-radius: 10px; background: #F0F6F2; color: #1E4D36; font-size: 14px; line-height: 1.6`)}>Check the catalog link, the courses taught in English and the semester dates before deciding. OIP makes the decision.</div>
{(item.pending) && (<><div style={css(`display: flex; gap: 10px`)}><button type="button" onClick={item.approve} style={css(`height: 46px; padding: 0 22px; border-radius: 10px; border: 0; background: #1E4D36; color: #FFFFFF; font-size: 15px`)}>Approve for planned leave</button><button type="button" onClick={item.reject} style={css(`height: 46px; padding: 0 22px; border-radius: 10px; border: 1px solid #D6D6D0; background: #FFFFFF; font-size: 15px`)}>Reject</button></div></>)}
</div></Fragment>))}
</div></>)}
{(v.oipP && !v.editing) && (<><div style={css(`display: flex; justify-content: flex-end`)}><button type="button" onClick={v.addUniversity} style={css(`height: 46px; padding: 0 20px; border-radius: 10px; border: 0; background: #1E4D36; color: #FFFFFF; font-size: 15px`)}>+ Add a partner university</button></div></>)}
{(v.oipP && v.editing) && (<><UniversityEditor v={v} /></>)}
{(v.oipStaff) && (<><StaffPanel v={v} /></>)}
{(v.oipStudents) && (<><StudentsPanel v={v} /></>)}
{(v.oipP && !v.editing) && (<><div style={css(`background: #FFFFFF; border: 1px solid #E5E5E0; border-radius: 16px; overflow: hidden`)}>
<div style={css(`display: grid; grid-template-columns: 2fr 1fr 1fr 1.6fr; padding: 14px 22px; background: #FAFAF7; font-size: 13px; color: #5F6368; font-weight: 600`)}><span>University</span><span>Next deadline</span><span>Documents · Courses</span><span>Status</span></div>
{(v.partners || []).map((item, item_i) => (<Fragment key={item_i}><div style={css(`display: grid; grid-template-columns: 2fr 1fr 1fr 1.6fr; align-items: center; padding: 14px 22px; border-top: 1px solid #F0F0EC; font-size: 15px`)}><span><a href={item.url} style={css(`font-weight: 600; color: #1A1A1A`)}>{item.name} ↗</a><span style={css(`display: block; font-size: 13px; color: #5F6368`)}>{item.city}, {item.country} · {item.progText}</span></span><span>{item.deadline}</span><span>{item.docs}</span><span style={css(`display: flex; align-items: center; gap: 8px; flex-wrap: wrap`)}><span style={css(`padding: 5px 10px; border-radius: 8px; font-size: 12px; font-weight: 600; background: ${item.sbg}; color: ${item.sfg}`)}>{item.status}</span>{(item.canConfirm) && (<><button type="button" onClick={item.confirm} style={css(`height: 34px; padding: 0 12px; border-radius: 8px; border: 0; background: #1E4D36; color: #FFFFFF; font-size: 13px`)}>Mark as checked</button></>)}<button type="button" onClick={item.edit} style={css(`height: 34px; padding: 0 12px; border-radius: 8px; border: 1px solid #D6D6D0; background: #FFFFFF; font-size: 13px`)}>Edit</button></span></div></Fragment>))}
</div></>)}
</div></>)}

{(v.isStudent) && (<><div style={css(`display: flex; justify-content: space-between; align-items: center; padding-top: 20px; border-top: 1px solid #E5E5E0`)}>
{(v.hasBack) && (<><button type="button" onClick={v.back} style={css(`height: 48px; padding: 0 14px; border: 0; background: transparent; font-size: 16px`)}>← Back</button></>)}{(v.noBack) && (<><span></span></>)}
{(v.hasNext) && (<><button type="button" onClick={v.next} style={css(`height: 54px; padding: 0 26px; border-radius: 10px; border: 0; background: #1E4D36; color: #FFFFFF; font-size: 16px; font-weight: 500`)}>{v.nextLabel} →</button></>)}
</div></>)}
<div style={css(`display: flex; justify-content: space-between; font-size: 12px; color: #5F6368; padding-bottom: 60px`)}><span>AUIBridge · A little preparation. A bigger world.</span><span>Costs are estimates · Always confirm dates on the university's official page</span></div>
</main>
</div>

{(v.showAssist) && (<><section aria-label="Assistant" style={css(`position: absolute; right: 28px; bottom: 108px; width: 390px; max-height: 540px; box-sizing: border-box; background: #FFFFFF; border: 1px solid #E5E5E0; border-radius: 16px; box-shadow: 0 14px 34px rgba(0,0,0,0.16); display: flex; flex-direction: column; overflow: hidden`)}>
<div style={css(`display: flex; align-items: center; gap: 10px; padding: 14px 16px; background: #1E4D36; color: #FFFFFF`)}><span style={css(`flex: 1; font-size: 16px; font-weight: 600`)}>AUIBridge assistant</span><button type="button" aria-label="Close assistant" onClick={v.toggleAssist} style={css(`width: 36px; height: 36px; border: 0; border-radius: 18px; background: transparent; color: #FFFFFF; font-size: 20px`)}>×</button></div>
<div style={css(`flex: 1; overflow-y: auto; padding: 16px; display: flex; flex-direction: column; gap: 10px`)}>{(v.msgs || []).map((item, item_i) => (<Fragment key={item_i}><div style={css(`align-self: ${item.align}; max-width: 85%; padding: 10px 14px; border-radius: 12px; font-size: 14px; line-height: 1.5; background: ${item.bg}; color: ${item.fg}`)}>{item.text}</div></Fragment>))}</div>
<div style={css(`display: flex; flex-wrap: wrap; gap: 6px; padding: 0 12px 10px`)}>{(v.quick || []).map((item, item_i) => (<Fragment key={item_i}><button type="button" onClick={item.ask} style={css(`height: 32px; padding: 0 12px; border-radius: 16px; border: 1px solid #D6D6D0; background: #FFFFFF; font-size: 13px`)}>{item.text}</button></Fragment>))}</div>
<div style={css(`display: flex; gap: 8px; padding: 12px; border-top: 1px solid #E5E5E0`)}><label htmlFor="am" style={css(`position: absolute; left: -9999px`)}>Message</label><input id="am" type="text" value={v.draftMsg} onChange={v.onMsg} onKeyDown={v.onMsgKey} placeholder="Ask about courses, documents..." style={css(`flex: 1; min-width: 0; height: 44px; padding: 0 12px; border: 1px solid #D6D6D0; border-radius: 10px; font-size: 14px`)} /><button type="button" onClick={v.sendMsg} style={css(`height: 44px; padding: 0 16px; border-radius: 10px; border: 0; background: #1E4D36; color: #FFFFFF; font-size: 14px`)}>Send</button></div>
</section></>)}
{(v.isStudent) && (<><button type="button" aria-label="Open assistant" onClick={v.toggleAssist} style={css(`position: absolute; right: 28px; bottom: 28px; width: 68px; height: 68px; border-radius: 34px; border: 0; background: #1E4D36; display: flex; align-items: center; justify-content: center; box-shadow: 0 8px 22px rgba(30,77,54,0.35)`)}><svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z" /><path d="M19 3v4M17 5h4" /></svg></button></>)}
</div>
  );
}

function ProposeForm({ v, code }) {
  const box = { height: 44, padding: '0 12px', border: '1px solid #D6D6D0', borderRadius: 10, fontSize: 15, fontFamily: 'inherit' };
  const lab = { display: 'flex', flexDirection: 'column', gap: 6, fontSize: 14, color: '#5F6368' };
  return (
    <div style={{ flex: '1 1 100%', display: 'flex', flexDirection: 'column', gap: 12, padding: 16, borderRadius: 12, background: '#FAFAF7', border: '1px solid #F0F0EC' }}>
      <div style={{ fontSize: 15, fontWeight: 600 }}>Propose a course for {code}</div>
      <div style={{ fontSize: 13, color: '#5F6368', lineHeight: 1.5 }}>Copy the details from the university's official course page. Your coordinator compares it with the AUI syllabus and decides.</div>
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', gap: 10 }}>
        <label style={lab}>Course title<input value={v.prop.title} onChange={v.setProp('title')} style={box} /></label>
        <label style={lab}>Course code (if any)<input value={v.prop.hostCode} onChange={v.setProp('hostCode')} style={box} /></label>
        <label style={lab}>Credits (if shown)<input value={v.prop.credits} onChange={v.setProp('credits')} style={box} /></label>
      </div>
      <label style={lab}>Link to the official course page<input value={v.prop.link} onChange={v.setProp('link')} placeholder="https://" style={box} /></label>
      <label style={lab}>Course description or syllabus (paste it)<textarea rows="4" value={v.prop.description} onChange={v.setProp('description')} style={{ ...box, height: 'auto', padding: 12 }} /></label>
      <label style={lab}>Why it matches (optional)<textarea rows="2" value={v.prop.note} onChange={v.setProp('note')} style={{ ...box, height: 'auto', padding: 12 }} /></label>
      {v.propErr && <div style={{ padding: '10px 14px', borderRadius: 10, background: '#FBE2E0', color: '#8A1C14', fontSize: 14 }}>{v.propErr}</div>}
      <div style={{ display: 'flex', gap: 10 }}>
        <button type="button" disabled={v.propBusy} onClick={() => v.submitProp(code)} style={{ height: 44, padding: '0 18px', borderRadius: 10, border: 0, background: '#1E4D36', color: '#FFFFFF', fontSize: 14 }}>{v.propBusy ? 'Sending...' : 'Send to coordinator'}</button>
        <button type="button" onClick={v.closeProp} style={{ height: 44, padding: '0 18px', borderRadius: 10, border: '1px solid #D6D6D0', background: '#FFFFFF', fontSize: 14 }}>Cancel</button>
      </div>
    </div>
  );
}
