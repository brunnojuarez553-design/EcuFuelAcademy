import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const source=readFileSync(new URL('../dist/analytics.js',import.meta.url),'utf8');
function fixture(id,hash='',search=''){
 const scripts=[],listeners={},location={origin:'https://ecufuelacademy.com',hostname:'ecufuelacademy.com',hash,search,reloads:0,reload(){this.reloads++}};
 const document={cookie:'_ga=fixture',createElement:()=>({}),head:{append:s=>scripts.push(s)}};
 const win={ECU_CONFIG:{gaMeasurementId:id},ecuRouteHash:()=>location.hash||'#inicio',addEventListener:(name,fn)=>listeners[name]=fn};
 vm.runInNewContext(source,{window:win,location,document,console,encodeURIComponent});
 return {win,scripts,listeners,location,document,commands:()=>Array.from(win.dataLayer||[],x=>Array.from(x))};
}
test('unconfigured or declined analytics makes no external requests',()=>{
 for(const id of [null,'invalid','G-TEST1234']){
  const f=fixture(id);assert.equal(f.scripts.length,0);
  f.win.ecuAnalytics.setConsent(false);f.win.ecuAnalytics.track('cart_item_added');
  assert.equal(f.scripts.length,0);assert.equal(f.commands().length,0);
  if(id!== 'G-TEST1234'){f.win.ecuAnalytics.setConsent(true);assert.equal(f.scripts.length,0)}
 }
});
test('consent loads once, page views are sanitized, and private routes have no page views',()=>{
 const f=fixture('G-TEST1234');
 f.win.ecuAnalytics.setConsent(true);assert.equal(f.scripts.length,1);
 assert.equal(f.commands().filter(x=>x[0]==='event'&&x[1]==='page_view').length,1);
 f.listeners.hashchange();assert.equal(f.commands().filter(x=>x[1]==='page_view').length,1);
 f.location.hash='#cuenta';f.listeners.hashchange();assert.equal(f.win['ga-disable-G-TEST1234'],true);
 assert.equal(f.commands().filter(x=>x[1]==='page_view').length,1);
 f.win.ecuAnalytics.track('registration_submitted',{email:'never-send@example.invalid'});
 assert.equal(f.commands().filter(x=>x[1]==='registration_submitted').length,1);
 assert.ok(!JSON.stringify(f.commands()).includes('never-send'));
 assert.ok(!JSON.stringify(f.commands()).includes('#cuenta'));
 f.location.hash='#admin';f.listeners.hashchange();assert.equal(f.win.ecuAnalytics.track('cart_item_added'),false);
 f.win.ecuAnalytics.setConsent(false);assert.equal(f.win['ga-disable-G-TEST1234'],true);assert.equal(f.location.reloads,1);
});
test('query parameters and authentication fragments are blocked',()=>{
 for(const [hash,search] of [['','#token=private'],['#access_token=secret','']]){
  const f=fixture('G-TEST1234',hash,search);f.win.ecuAnalytics.setConsent(true);assert.equal(f.scripts.length,0);
 }
});
