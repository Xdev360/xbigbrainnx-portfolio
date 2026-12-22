(function(){try{
/* Demo data. Laid down fresh on every visit, dated around today. */
var S=sessionStorage,q=location.search,fresh=/[?&]fresh=/.test(q);
var pool=['n1','n2','n3','n4','n5','n6','n7','n8','n9','n10','n11','n12'];
crypto.randomUUID=function(){var c=+(S.getItem('mylo.demo.n')||0)+1;S.setItem('mylo.demo.n',c);return c<=60?'n'+c:'z'+c};
if(S.getItem('mylo.demo')&&!fresh)return;
for(var i=localStorage.length-1;i>=0;i--){var k=localStorage.key(i);if(k&&k.indexOf('mylo.')===0)localStorage.removeItem(k)}
S.setItem('mylo.demo','1');S.setItem('mylo.demo.n','0');S.setItem('mylo.signin.splash','1');
var put=function(k,v){localStorage.setItem(k,JSON.stringify(v))},now=new Date();
var D=function(n){var d=new Date(now);d.setDate(d.getDate()+n);return d},I=function(d){return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)};
var day=function(n){return I(D(n))},at=function(n,h,m){var d=D(n);d.setHours(h,m||0,0,0);return d.toISOString()};
var log=function(from,to,skip){var o=[];for(var n=from;n<=to;n++)if(!skip||!skip(n))o.push(day(n));return o};
var T=function(l,t){return{label:l,tone:t}};
put('mylo.app.v1',{items:[
{id:'s-gym',kind:'system',title:'Gym',date:day(-96),time:'06:00',minutes:45,with:'Tobi',tag:T('Fitness','green'),done:false},
{id:'s-water',kind:'system',title:'Drink water',date:day(-96),tag:T('Health','blue'),done:false},
{id:'s-read',kind:'system',title:'Read 10 pages',date:day(-96),time:'21:00',minutes:20,tag:T('Growth','amber'),done:false},
{id:'g-mylo',kind:'goal',title:'Launch the new website',date:day(18),tag:T('Work','amber'),done:false},
{id:'g-run',kind:'goal',title:'Run 10 km without stopping',date:day(40),tag:T('Fitness','green'),done:false},
{id:'t-1',kind:'task',title:'Send Ada the plan',date:day(0),time:'10:00',minutes:15,with:'Ada',tag:T('Work','amber'),done:true,doneAt:new Date(+now-36e5).toISOString()},
{id:'t-2',kind:'task',title:'Design review with Sam',date:day(0),time:'14:30',minutes:45,with:'Sam',tag:T('Work','amber'),done:false},
{id:'t-3',kind:'task',title:'Call mum',date:day(0),time:'19:00',minutes:20,tag:T('Social','red'),done:false},
{id:'d-1',kind:'todo',title:'Buy oats',date:day(0),done:false},
{id:'d-2',kind:'todo',title:'Reply to Kemi',date:day(0),done:true,doneAt:new Date(+now-18e5).toISOString()},
{id:'t-4',kind:'task',title:'Record the voiceover',date:day(1),time:'11:00',minutes:30,tag:T('Work','amber'),done:false}]});
var gap=function(n){return n===-25||n===-26};
put('mylo.goals.meta.v1',{'s-gym':{repeat:'daily',room:true,log:log(-96,0,gap)},'s-water':{repeat:'daily',log:log(-96,-1,gap)},'s-read':{repeat:'daily',log:log(-96,-1,function(n){return gap(n)||n%9===0})},
'g-mylo':{room:true,steps:[{id:'a',title:'Write the copy',done:true},{id:'b',title:'Design the pages',done:true},{id:'c',title:'Build it',done:true},{id:'d',title:'Test on a phone',done:false},{id:'e',title:'Go live',done:false}]},
'g-run':{steps:[{id:'a',title:'3 km',done:true},{id:'b',title:'5 km',done:true},{id:'c',title:'8 km',done:false},{id:'d',title:'10 km',done:false}]}});
put('mylo.goals.journal.v1',{});
put('mylo.goals.moments.v1',{lastOpen:day(0),morning:day(0),evening:day(0),perfect:day(0),back:day(0)});
put('mylo.onboarding.v1',{want:[],done:true,myloName:'Mylo',vibe:'playful',at:at(-96,9),birthday:'2000-01-01'});put('mylo.explore.v1',1);
put('mylo.profile.v1',{name:'Ibraheem',username:'xbigbrainnx',bio:'Making things people come back to.',photo:null,myloLook:true,showStreak:true,visibility:'friends',badge:'purple',verified:true,premium:false,showcase:['studio-vibes','gala-night','mylo-queen'],pets:['p1','p2'],badges:['streak_7','streak_21','streak_14']});
var mon=function(w){var d=D(-((now.getDay()+6)%7)-7*w);return I(d)},op=function(w,t,c){return{week:mon(w),tier:t,card:c,dup:false,at:at(-7*w,18),seen:true}};
put('mylo.rewards.state.v1',{opened:[op(9,'wood','winter-cozy'),op(8,'wood','morning-run'),op(7,'silver','studio-vibes'),op(6,'gold','ballet-day'),op(5,'gold','gala-night'),op(2,'gold','mylo-queen')],cards:{'winter-cozy':2,'morning-run':1,'pink-pilates':1,'studio-vibes':1,'ballet-day':1,'gala-night':1,'mylo-queen':1},shards:3,goldSinceLegendary:0,goldOpened:3,eggs:[{id:'e2',kind:'orange-sunset',at:at(-6,18)}],nest:{id:'e1',kind:'purple-galaxy',at:at(-3,18),since:day(-2)},hatched:null,pets:[{id:'p1',kind:'pip-tiger',name:'Pip',at:at(-20,9)},{id:'p2',kind:'momo-galaxy',name:'Momo',at:at(-12,9)}],out:'p1',wearing:'studio-vibes',gifts:[],pinned:'gala-night',seenBadges:['streak_3','streak_7','first_goal','streak_14','streak_21','streak_30','goals_25','room_duo'],appIcon:'violet',lastLevel:8,keysSpent:0,firstEgg:true});
put('mylo.tester.v1',true);
put('mylo.world.look.v1',{name:'Mylo',colour:'cloud',face:'happy',outfit:'headphones',extras:[],scene:'sky',shine:true,backdrop:'city',style:'studio'});
var ME={name:'Ibraheem',handle:'xbigbrainnx'},TO={name:'Tobi',handle:'tobi'},AD={name:'Ada',handle:'ada'},KE={name:'Kemi',handle:'kemi'},SA={name:'Sam',handle:'sam'};
put('mylo.social.friends.v1',[TO,AD,KE,SA].map(function(p,i){return{name:p.name,handle:p.handle,addedAt:+D(-60+i*9),loved:i===1}}));
put('mylo.social.posts.v1',[
{id:'p-1',kind:'thought',by:TO,at:+now-42e5,audience:'Friends',text:'Day 21 of showing up. I did not feel like it. I went anyway.',reactions:{ada:'proud',kemi:'letsgo'},comments:[{id:'c1',by:AD,text:'This is the one',at:+now-36e5,likes:['tobi']}],reposts:[]},
{id:'p-2',kind:'quote',by:AD,at:+now-9e6,audience:'Friends',text:'Small steps still count as steps.',saidBy:'Ada',tone:'amber',size:'Medium',reactions:{tobi:'love',sam:'love',xbigbrainnx:'proud'},comments:[],reposts:['kemi']},
{id:'p-3',kind:'thought',by:KE,at:+now-2e7,audience:'Friends',text:'Who else is reading tonight? Ten pages, then sleep.',reactions:{},comments:[],reposts:[]},
{id:'p-4',kind:'quote',by:ME,at:+now-9e7,audience:'Friends',text:'It is hard to do it alone. So do it together.',saidBy:'Mylo',tone:'ink',size:'Large',reactions:{tobi:'letsgo',ada:'love',kemi:'love'},comments:[],reposts:[]}]);
put('mylo.apps.identities.v1',['moves','finisher']);
put('mylo.apps.challenges.v1',[{id:'ch-1',kind:'challenge',title:'No phone before 8',people:['Tobi','Ada'],days:7,loser:'Buys breakfast',proof:false,nudge:true,startedAt:at(-3,8),checkins:{you:[day(-3),day(-2),day(-1)],Tobi:[day(-3),day(-1)],Ada:[day(-3),day(-2),day(-1)]},status:'active',room:'Morning crew'},{id:'ch-2',kind:'dare',title:'Send a voice note singing',people:['Tobi'],days:1,proof:true,nudge:false,startedAt:at(0,8),checkins:{},from:'Tobi',status:'offered'}]);
put('mylo.apps.results.v1',[{id:'r1',game:'chess',vs:'Mylo',outcome:'won',at:at(-1,20),moves:31},{id:'r2',game:'rush',vs:'Mylo',outcome:'lost',at:at(-2,20)}]);
put('mylo.world.visits.v1',[{id:'v1',friend:'Tobi',status:'invited',activity:'Movie night',when:'Tonight, 8 PM',messages:0}]);
put('mylo.world.theme.v1','light');
}catch(e){}})();
