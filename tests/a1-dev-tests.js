// From repository root: node tests/a1-dev-tests.js
// Or cscript //nologo tests\a1-dev-tests.js when Windows Script Host is enabled.
var code;
if (typeof require==="function") {
    code=require("fs").readFileSync("OrderAdjustment-A1-DEV.jsx","utf8");
    var WScript={Echo:function(value){console.log(value);}};
} else {
    var stream=new ActiveXObject("ADODB.Stream");
    stream.Type=2; stream.Charset="utf-8"; stream.Open();
    stream.LoadFromFile("OrderAdjustment-A1-DEV.jsx");
    code=stream.ReadText(); stream.Close();
}
var statusUpdates=[];
function Window() {
    this.children=[];
    this.add=function(kind,unused,label){
        var child=new Window();child.text=label;child.kind=kind;this.children.push(child);return child;
    };
    this.show=function(){};
    this.update=function(){
        var bar=this.children[this.children.length-1];
        statusUpdates.push(bar.children[0].text+" | "+bar.children[1].text);
    };
}
var api;
code=code.replace(/^\uFEFF/,"").replace(/^#target[^\r\n]*/,"");
code=code.replace("    dialog.show();","api={plan:planConsolidation,identify:identify,inspect:inspect,backgrounds:backgrounds,clear:clearEmptySlots,finish:finalizeBackgrounds,transfer:transfer,timestamp:timestamp,log:log,stage:stage,setLogs:function(a,b){activeDebug=a;activeReport=b;},getStep:function(){return currentStep;},run:function(mode){source.text='/source';output.text='/destination';run(mode);}};");
code=code.replace("api={plan:","api={compact:compactRetained,plan:");
eval(code);
var checks=0;
function ok(value,label){if(!value) throw new Error(label);checks++;}
function throws(fn,label){var threw=false;try{fn();}catch(e){threw=true;}ok(threw,label);}
function layer(name,parent){var l={typename:"Layer",name:name,parent:parent,layers:[],pageItems:[],visible:true,locked:false};parent.layers.push(l);return l;}
function group(name,parent,b){
 var g={typename:"GroupItem",name:name,parent:parent,pageItems:[],geometricBounds:b,hidden:false,locked:false,clipped:false};parent.pageItems.push(g);
 g.remove=function(){
  g.removed=true;var d=g;while(d.parent)d=d.parent;
  for(var k=d.textFrames.length-1;k>=0;k--){var p=d.textFrames[k];while(p && p!==g)p=p.parent;if(p===g)d.textFrames.splice(k,1);}
  for(k=parent.pageItems.length-1;k>=0;k--)if(parent.pageItems[k]===g)parent.pageItems.splice(k,1);
 };
 g.duplicate=function(destination){
  var d=destination;while(d.parent)d=d.parent;
  function clone(item,p){
   if(item.typename==="TextFrame")return text(item.name,item.contents,p,item.geometricBounds.slice(0),d);
   var c=group(item.name,p,item.geometricBounds.slice(0));for(var k=0;k<item.pageItems.length;k++)clone(item.pageItems[k],c);return c;
  }
  return clone(g,destination);
 };
 g.translate=function(dx,dy){function shift(item){var a=item.geometricBounds;item.geometricBounds=[a[0]+dx,a[1]+dy,a[2]+dx,a[3]+dy];if(item.pageItems)for(var k=0;k<item.pageItems.length;k++)shift(item.pageItems[k]);}shift(g);};
 return g;
}
function text(name,contents,parent,b,doc){var t={typename:"TextFrame",name:name,contents:contents,parent:parent,geometricBounds:b,hidden:false,locked:false};parent.pageItems.push(t);doc.textFrames.push(t);return t;}
function slots(){return [{b:[0,100,100,0],used:false,items:[]},{b:[100,100,200,0],used:false,items:[]}];}
function fixture(bg){
 var d={typename:"Document",layers:[],pathItems:[],textFrames:[]};
 var cut=layer("CutLine",d),n=layer("Name",d), art=layer("Artwork",d);
 var boxes=slots();
 for(var i=0;i<2;i++) d.pathItems.push({parent:cut,closed:true,pathPoints:[1,2,3,4],geometricBounds:boxes[i].b,area:10000});
 var g=group("N5",n,[5,90,90,10]);text("N5_A1","hello",g,[10,90,30,70],d);
 var e=group("N6",n,[110,90,190,10]);text("N6-A1"," \r\n ",e,[110,90,130,70],d);
 if(bg){var u=layer("L007-BG",art),l=layer("L002-BG",art);for(i=0;i<2;i++){group("",u,boxes[i].b);group("",l,boxes[i].b);}}
 return {doc:d,name:n,art:art,work:g,empty:e};
}
var f=fixture(false),s=api.inspect(f.doc,true);
ok(s[0].used && !s[1].used,"content only; whitespace empty");
ok(s.backgroundMode==="ordinary","ordinary SKU path");
text("N6_A1","outside Name",group("N6",f.art,[110,90,190,10]),[110,90,130,70],f.doc);
ok(!api.inspect(f.doc,true)[1].used,"ignore A1 outside Name");
f.empty.pageItems[0].name="N99_A1";
ok(!api.inspect(f.doc,true)[1].used,"wrong number is not anchor");
f.empty.pageItems[0].name="other";
ok(!api.inspect(f.doc,true)[1].used,"missing A1 remains empty");
api.clear(s);ok(f.empty.removed && !f.work.removed,"clear empty group only");
ok(api.finish(s)===0,"ordinary SKU has no BG finalization");
f=fixture(true);s=api.inspect(f.doc,true);
ok(s[0].items.length===1 && s[1].items.length===1,"BG excluded from movable artwork");
api.clear(s);ok(!s[1].upperBG.removed && !s[1].lowerBG.removed,"clear preserves both backgrounds");
ok(api.finish(s)===1,"one L002 filler");
ok(s[1].upperBG.removed && !s[0].upperBG.removed && !s[1].lowerBG.removed,"remove upper only in final empty slot");
f=fixture(true);s=api.inspect(f.doc,true);s[1].used=true;
ok(api.finish(s)===0 && !s[1].upperBG.removed,"incoming job retains destination L007 background");
f=fixture(true);f.art.layers[0].name="L007-B";f.art.layers[1].name="L002-B";
ok(api.inspect(f.doc,true).backgroundMode==="L007/L002","-B alias");
f.art.layers.pop();throws(function(){api.inspect(f.doc,true);},"incomplete pair rejected");
f=fixture(true);f.art.layers.reverse();throws(function(){api.inspect(f.doc,true);},"wrong stacking rejected");
f=fixture(true);f.art.layers[0].locked=true;throws(function(){api.inspect(f.doc,true);},"locked BG rejected");
f=fixture(true);f.art.layers[0].pageItems[1].geometricBounds=[90,100,200,0];
throws(function(){api.inspect(f.doc,true);},"cross-slot BG rejected");
f=fixture(false);text("N5-A1","later",f.work,[110,90,130,70],f.doc);
ok(api.inspect(f.doc,true)[0].used,"first matching A1 used");
f=fixture(false);var dup=group("N8",f.name,[0,100,100,0]);text("N8_A1","x",dup,[10,90,20,70],f.doc);
throws(function(){api.inspect(f.doc,true);},"two groups in same slot rejected");
f=fixture(false);f.name.name="name";throws(function(){api.inspect(f.doc,true);},"exact Name layer required");
function mockLog(){return {fsName:"mock.txt",lines:[],closed:0,open:function(){return true;},writeln:function(line){this.lines.push(line);return true;},close:function(){this.closed++;}};}
ok(api.timestamp(new Date(Date.UTC(2026,11,18,2,24,0)))==="[2026-12-18 09:24:00] ","requested timestamp and fixed GMT+7");
ok(api.timestamp(new Date(Date.UTC(2026,11,31,18,0,0)))==="[2027-01-01 01:00:00] ","timezone date rollover");
var debug=mockLog(),master=mockLog();
api.log(debug,"line1\nline2\r\nline3");
ok(debug.lines.length===3 && /^\[\d{4}-\d\d-\d\d \d\d:\d\d:\d\d\] line/.test(debug.lines[2]),"every multiline entry timestamped");
ok(debug.closed===1,"log closed immediately");
debug=mockLog();api.setLogs(debug,master);
var result=api.stage("OPEN_EPS","A.eps",function(){ok(debug.closed===1 && debug.lines[0].indexOf("START | OPEN_EPS")>=0,"START persisted before action");return 7;},true);
ok(result===7 && debug.lines[1].indexOf("PASS | OPEN_EPS")>=0,"stage returns action result and PASS");
ok(master.lines.length===2,"major stages in master too");
var failed=false;
try{api.stage("SAVE_EPS","B.eps",function(){throw new Error("disk full");},true);}catch(e){failed=e.message==="disk full";}
ok(failed && debug.lines[debug.lines.length-1].indexOf("FAIL | SAVE_EPS")>=0,"failure logged and original error propagated");
ok(api.getStep().indexOf("SAVE_EPS")>=0,"failure retains current step");
var n=master.lines.length;api.stage("DETAIL","object",function(){},false);
ok(master.lines.length===n,"fine details stay in debug");
var broken=mockLog();broken.writeln=function(){return false;};
throws(function(){api.log(broken,"x");},"write failure reported");
ok(broken.closed===1,"write failure still closes file");
api.setLogs(null,null);
// Exercise the run coordinator and exact output layout with in-memory File/Folder mocks.
var files={},outputs={},alerts=[],opened=0,failOpen=false,menuCommands=[],inputNames=["A.eps"],docFactory=function(){return fixture(false).doc;};
function Folder(path){this.fullName=this.fsName=path;this.exists=true;this.layers=[];}
Folder.prototype.create=function(){return true;};
Folder.prototype.getFiles=function(){var list=[];if(this.fsName==="/source")for(var k=0;k<inputNames.length;k++)list.push(new File("/source/"+inputNames[k]));return list;};
function File(path){this.fullName=this.fsName=path;this.name=path.slice(path.lastIndexOf("/")+1);this.parent=new Folder(path.slice(0,path.lastIndexOf("/")));}
File.prototype.open=function(){if(!files[this.fsName]) files[this.fsName]=[];return true;};
File.prototype.writeln=function(line){files[this.fsName].push(line);return true;};
File.prototype.close=function(){};
function EPSSaveOptions(){}
var SaveOptions={DONOTSAVECHANGES:0},UserInteractionLevel={DONTDISPLAYALERTS:0},CoordinateSystem={DOCUMENTCOORDINATESYSTEM:1},ElementPlacement={PLACEATBEGINNING:0};
function alert(message){alerts.push(message);}
var app={documents:[],coordinateSystem:5,userInteractionLevel:6,executeMenuCommand:function(command){menuCommands.push(command);},open:function(file){
 if(failOpen) throw new Error("open blocked");
 opened++;
 var d=outputs[file.fsName] || docFactory(file);
 d.name=file.name;d.close=function(){opened--;};d.saveAs=function(result){outputs[result.fsName]=d;};
 return d;
}};
api.run(1);
var debugPath="",masterPath="",outputPath="",logCount=0;
for(var path in files){if(/\/logs\//.test(path))logCount++;if(/-debug\.txt$/.test(path)) debugPath=path;if(/-Master log\.txt$/.test(path)) masterPath=path;}
for(path in outputs) outputPath=path;
ok(logCount===2 && /^\/destination\/logs\/MiXXX[0-9]+-debug\.txt$/.test(debugPath) && /^\/destination\/logs\/MiXXX[0-9]+-Master log\.txt$/.test(masterPath),"exactly two logs at requested paths");
ok(/^\/destination\/EPS-MiXXX-[0-9]+\/A\.eps$/.test(outputPath),"requested EPS folder and filename");
var joined=files[debugPath].join("\n"),masterText=files[masterPath].join("\n");
ok(joined.indexOf("Version=0.1.8")>=0 && masterText.indexOf("Version=0.1.8")>=0,"both logs include version");
ok(menuCommands.length===3,"fit applied to scan, target and reopened output");
ok(menuCommands.join(",")==="fitin,fitin,fitin","view command only fits; never restores zoom");
ok(joined.indexOf("START | FIT_ARTBOARD")>=0 && masterText.indexOf("PASS | FIT_ARTBOARD")>=0,"fit operation logged");
ok(joined.indexOf("START | SAVE_EPS")>=0 && joined.indexOf("PASS | SAVE_EPS")>=0 && masterText.indexOf("PASS | VERIFY_OUTPUT")>=0,"save and verification lifecycle logged");
ok(joined.indexOf("END | RUN")>=0 && opened===0 && app.coordinateSystem===5 && app.userInteractionLevel===6,"cleanup and app state restored");
ok(alerts[0].indexOf("Saved: 1")>=0,"successful Mix summary");
files={};failOpen=true;api.run(3);
joined="";for(path in files) if(/-debug\.txt$/.test(path)) joined=files[path].join("\n");
ok(joined.indexOf("START | OPEN_EPS")>=0 && joined.indexOf("FAIL | OPEN_EPS")>=0 && joined.indexOf("FAIL | RUN")>=0,"open failure persists step and run failure");
ok(alerts[1].indexOf("OPEN_EPS")>=0 && alerts[1].indexOf("/source/A.eps")>=0,"error reports current step and file");
var sheets=[];var counts=[2,1,1,3,3];
for(var i=0;i<counts.length;i++){var used=[];for(var j=0;j<counts[i];j++)used.push(j);sheets.push({capacity:8,used:used});}
var plan=api.plan(sheets);
ok(plan.length===2 && plan[0].filled===8 && plan[1].filled===2,"N012 regression: 8+2 instead of 7+3");
ok(plan[0].source===0 && plan[1].source===4,"start file 1; next output is first unconsumed file");
ok(plan[0].moves[0].source===1 && plan[0].moves[0].from===0,"consume file 2 first");
ok(plan[1].retained.join(",")==="1,2","partially consumed donor retains only untransferred work");
var seen={},pieces=0;
for(i=0;i<plan.length;i++){
 for(j=0;j<plan[i].retained.length;j++){var key=plan[i].source+":"+plan[i].retained[j];ok(!seen[key],"retained piece unique");seen[key]=true;pieces++;}
 for(j=0;j<plan[i].moves.length;j++){var m=plan[i].moves[j];key=m.source+":"+m.from;ok(!seen[key],"moved piece unique");seen[key]=true;pieces++;}
}
ok(pieces===10 && sheets[4].used.length===3,"conserve all pieces without changing scan data");
ok(api.plan([{capacity:8,used:[]},{capacity:8,used:[]}]).length===0,"zero work creates no EPS");
plan=api.plan([{capacity:2,used:[]},{capacity:2,used:[0,1]}]);
ok(plan.length===1 && plan[0].source===0 && plan[0].filled===2,"empty first template receives later work");
files={};outputs={};alerts=[];statusUpdates=[];failOpen=false;inputNames=["A.eps","B.eps"];
docFactory=function(file){var f=fixture(false);f.work.pageItems[0].contents=file.name==="A.eps"?"11111111111111":"22222222222222";if(file.name==="B.eps")f.empty.pageItems[0].contents="33333333333333";return f.doc;};
api.run(1);
var first=null,second=null;
for(path in outputs){if(/A\.eps$/.test(path))first=outputs[path];if(/B\.eps$/.test(path))second=outputs[path];}
ok(!!first && !!second && alerts[0].indexOf("Saved: 2")>=0,"two-file Mix completes after partial donor consumption");
var firstSlots=api.inspect(first),secondSlots=api.inspect(second);
ok(firstSlots[0].info.oid==="11111111111111" && firstSlots[1].info.oid==="22222222222222","first output keeps own job and takes first donor piece");
ok(secondSlots[0].info.oid==="33333333333333" && !secondSlots[1].used,"second output compacts remaining donor job into slot 1");
ok(opened===0,"multi-output donor documents cleaned up");
var frameRows=[];
for(path in files) if(/\/EPS-MiXXX-[0-9]+\/Frame Data\.jsonl$/.test(path)) {
    for(i=0;i<files[path].length;i++) frameRows.push(eval("("+files[path][i]+")"));
}
ok(frameRows.length===5 && frameRows[0].event==="layout" && /\/A\.eps$/.test(frameRows[0].output)
    && frameRows[0].frames[1].boundsPt.join(",")==="100,100,200,0" && !frameRows[0].frames[1].used,"Frame Data includes output path, slot bounds and initial occupancy");
ok(frameRows[1].event==="filled" && frameRows[1].slot===2 && frameRows[1].occupied===2 && frameRows[1].empty===0
    && frameRows[2].event==="verified" && frameRows[2].frames[1].used,"successful placement updates Frame Data before verified snapshot");
ok(/\/B\.eps$/.test(frameRows[3].output) && frameRows[3].frames[0].used && !frameRows[3].frames[1].used
    && frameRows[4].empty===1,"next target gets its own compacted layout and empty count");
var statusHistory=statusUpdates.join("\n");
ok(/Frame W x H: 3\.53 x 3\.53 cm/.test(statusHistory)
    && /Mix: 2 \/ 3 \| Donor B\.eps \| 1 \/ 2/.test(statusHistory)
    && /Mix: 3 \/ 3 \| Done/.test(statusHistory),"status shows dimensions, live donor occupancy and final run progress");
files={};api.run(3);
var scanFiles=0;
for(path in files) scanFiles++;
ok(scanFiles===2 && /Saved: 0/.test(alerts[1]),"Scan leaves Frame Data and EPS creation to Mix");
f=fixture(true);f.work.pageItems[0].contents="";f.empty.pageItems[0].contents="44444444444444";
s=api.inspect(f.doc,true);var bg0=s[0].upperBG,bg1=s[1].upperBG;
api.clear(s);api.compact(s,[1]);
ok(s[0].used && !s[1].used && s[0].info.oid==="44444444444444","compaction updates occupancy and OID");
ok(f.empty.geometricBounds[0]===10 && f.empty.pageItems[0].geometricBounds[0]===10,"group and A1 shift together");
ok(s[0].upperBG===bg0 && s[1].upperBG===bg1 && bg1.geometricBounds[0]===100,"backgrounds remain at destination slots");
ok(api.finish(s)===1 && !bg0.removed && bg1.removed,"BG finalization uses compacted occupancy");
var compacted=api.inspect(f.doc);
ok(compacted[0].used && !compacted[1].used,"reinspection agrees with compacted layout");
var multi=[{b:[0,100,100,0],used:false,items:[]},{b:[100,100,200,0],used:true,info:{oid:"a"},items:[]},{b:[0,0,100,-100],used:true,info:{oid:"b"},items:[]}];
var shifts=[];multi[1].items=[{item:{translate:function(x,y){shifts.push([x,y]);}}}];multi[2].items=[{item:{translate:function(x,y){shifts.push([x,y]);}}}];
api.compact(multi,[1,2]);
ok(multi[0].info.oid==="a" && multi[1].info.oid==="b" && !multi[2].used,"sequential compaction safely reuses a vacated slot");
ok(shifts[0][0]===-100 && shifts[1][0]===100 && shifts[1][1]===100,"compaction handles row changes");
var donorFixture=fixture(false),targetFixture=fixture(false);
donorFixture.work.pageItems[0].contents="55555555555555";
var donorSlots=api.inspect(donorFixture.doc,true),destSlots=api.inspect(targetFixture.doc,true);
api.clear(destSlots);api.transfer(donorSlots[0],destSlots[1],targetFixture.doc);
ok(donorFixture.work.removed && !api.inspect(donorFixture.doc)[0].used,"successful transfer removes original donor job");
ok(api.inspect(targetFixture.doc)[1].info.oid==="55555555555555","destination copy survives removal of original");
ok(!donorSlots[0].used && donorSlots[0].items.length===0 && donorSlots[0].info.oid==="55555555555555","donor metadata cleared while OID remains available for transfer report");
donorFixture=fixture(false);targetFixture=fixture(false);
donorSlots=api.inspect(donorFixture.doc,true);destSlots=api.inspect(targetFixture.doc,true);api.clear(destSlots);
var badItem=group("bad",donorFixture.name,[5,90,90,10]);badItem.duplicate=function(){throw new Error("copy failed");};
donorSlots[0].items.unshift({item:badItem,route:[donorFixture.name]});
throws(function(){api.transfer(donorSlots[0],destSlots[1],targetFixture.doc);},"later object copy failure aborts transfer");
ok(!donorFixture.work.removed && !badItem.removed && donorSlots[0].used,"all originals retained until every object has copied and positioned successfully");
WScript.Echo("PASS "+checks+" checks (mock Illustrator objects; not Illustrator integration)");
