import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile,readdir} from 'node:fs/promises';
import {dirname,resolve,relative,isAbsolute} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';

const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const hash=data=>createHash('sha256').update(data).digest('hex');
const canonical=value=>Array.isArray(value)?'['+value.map(canonical).join(',')+']'
 :value&&typeof value==='object'?'{'+Object.keys(value).sort().map(key=>JSON.stringify(key)+':'+canonical(value[key])).join(',')+'}'
 :JSON.stringify(value);
const json=async path=>JSON.parse(await readFile(path,'utf8'));
const catalogue=await json(resolve(root,'codex/catalog.json'));
const piCatalogue=await json(resolve(root,'pi/catalog.json'));
const cindy=await json(resolve(root,'cindy/catalog.json'));
for(const item of cindy.packages){
 const raw=await readFile(resolve(root,item.path));
 assert.equal(raw.length,item.file_bytes,'Cindy file size');
 assert.equal(hash(raw),item.file_sha256,'Cindy file digest');
 const bundle=JSON.parse(raw),w=bundle.workflow,assets=bundle.bundledAssets;
 assert.equal(bundle.format,item.format);
 assert.equal(w.id,item.id);
 assert.equal(w.revision,item.workflow_revision);
 assert.equal(w.updateSource.packageId,item.id);
 assert.equal(w.updateSource.packageVersion,item.package_version);
 assert.equal(w.nodes.length,item.node_count);
 assert.equal(w.edges.length,item.edge_count);
 assert.equal(w.lanes.length,item.lane_count);
 assert.equal(assets.length,item.bundled_asset_count);
 assert.equal(bundle.portableMode,true);
 assert.equal(bundle.portabilityReport.portable,true);
 assert.ok(Object.values(w.bindings).every(b=>!b.route),'Remove personal model routes');
 assert.deepEqual(w.environment.bundledAssets,assets);
 const paths=new Set();
 for(const a of assets){
  assert(!paths.has(a.path),'Duplicate toolkit file '+a.path);
  paths.add(a.path);
  const data=Buffer.from(a.content,a.encoding);
  assert.equal(data.length,a.bytes,a.path);
  assert.equal(hash(data),a.sha256,a.path);
 }
 for(const kit of item.dependencies.bundled_toolkits){
  const requirement=w.environment.requirements.find(r=>r.id===kit.id);
  assert.equal(requirement.install.targetSubdir,kit.target_subdir);
  const included=new Set(assets.filter(a=>a.requirementId===kit.id).map(a=>a.path));
  assert.equal(included.size,kit.file_count);
  for(const name of requirement.markerFiles)assert(included.has(name),'Missing toolkit file '+name);
 }
 console.log('PASS Cindy',item.name,item.package_version,w.revision);
}
const validators={};
for(const [platform,flag,module] of [['codex','--engine','plugins/codex-agents-workflow/control-plane/lib/workflow-package.mjs'],['pi','--pi-engine','core/workflow-package.mjs']]){
 const index=process.argv.indexOf(flag);
 if(index!==-1){
  assert(process.argv[index+1],flag+' requires a source repository path');
  ({validateWorkflowPackage:validators[platform]}=await import(pathToFileURL(resolve(process.argv[index+1],module)).href));
 }
}
for(const [platform,catalog] of [['codex',catalogue],['pi',piCatalogue]])for(const item of catalog.packages){
 const validate=validators[platform];
 const file=resolve(root,item.path),raw=await readFile(file),bundle=JSON.parse(raw);
 assert.equal(hash(raw),item.file_sha256,`${item.name}: file digest`);
 const {package_sha256,...payload}=bundle;
 assert.equal(hash(canonical(payload)),package_sha256,`${item.name}: package digest`);
 assert.equal(package_sha256,item.package_sha256);
 const {revision_hash,...snapshot}=payload.snapshot;
 assert.equal(hash(canonical(snapshot)),revision_hash,`${item.name}: revision digest`);
 assert.equal(revision_hash,item.workflow_revision_hash);
 assert.equal(item.platform,platform);
 assert.equal(payload.format,platform==='pi'?'pi-caw.workflow.package':'codex.workflow.package');
 assert.equal(payload.compatibility.plugin,platform==='pi'?'pi-CAW':'codex-agents-workflow');
 assert.equal(payload.package.id,item.id);
 assert.equal(payload.package.version,item.package_version);
 assert.deepEqual(payload.dependencies,item.dependencies);
 const paths=new Set();
 const manifest=[];
 for(const object of payload.objects){
  assert(!paths.has(object.path),'Duplicate resource');paths.add(object.path);
  assert(!isAbsolute(object.path)&&!object.path.split(/[\\/]/).includes('..'),'Portable resource path');
  assert(!object.path.toLowerCase().startsWith('source/'),'Private authoring source');
  assert(!/(?:^|[/\\])agents?\.md$/i.test(object.path),'Private maintainer instructions');
  const bytes=Buffer.from(object.content_base64,'base64');
  assert.equal(bytes.length,object.bytes);assert.equal(hash(bytes),object.sha256);
  assert(!/(?:G:[/\\]Baiduyun|C:[/\\]Users[/\\]tgy23|gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{40,}|sk-proj-[A-Za-z0-9_-]{30,})/.test(bytes.toString()),'Private path or credential');
  manifest.push({path:object.path,sha256:object.sha256,bytes:object.bytes});
 }
 manifest.sort((a,b)=>a.path<b.path?-1:a.path>b.path?1:0);
 assert.deepEqual(manifest,payload.snapshot.resources);
 assert.equal(paths.size,item.resource_count);
 const nodes=payload.snapshot.workflow.nodes,ids=new Set(nodes.map(n=>n.id));
 assert.equal(ids.size,nodes.length);assert.equal(nodes.length,item.node_count);
 for(const edge of payload.snapshot.workflow.edges)assert(ids.has(edge.source)&&ids.has(edge.target),'Unknown edge endpoint');
 if(validate)validate(bundle);
 console.log(`PASS ${platform}/${item.name}: ${nodes.length} nodes, ${paths.size} resources${validate?', official engine validator':''}`);
}

function cost(arm,pricing){
 const u=arm.usage??arm;
 return ((u.input_tokens-u.cached_input_tokens)*(pricing.input??pricing.fresh_input_per_million)
  +u.cached_input_tokens*(pricing.cached_input??pricing.cached_input_per_million)
  +u.output_tokens*(pricing.output??pricing.output_per_million))/1e6;
}
const metrics=await json(resolve(root,'workflow_explanations/experiments/results.json'));
if(metrics.html_052_single){
 const latest=metrics.html_052_single;
 for(const arm of [latest.skill,latest.workflow,...latest.workflow_components])
  assert(Math.abs(cost(arm,latest.pricing_usd_per_million)-arm.cost_usd)<1e-9,'0.5.2 single-page cost');
 assert(Math.abs(latest.workflow_components.reduce((n,r)=>n+r.cost_usd,0)-latest.workflow.cost_usd)<1e-9,'0.5.2 full business cost');
 assert.equal(latest.workflow_phases.reduce((n,r)=>n+r.wall_ms,0),latest.workflow.wall_ms,'0.5.2 full business time');
 const current=catalogue.packages.find(p=>p.id==='answer-me-with-html-evidence');
 assert.equal(metrics.measured_package.workflow_revision_hash,latest.tested_workflow_revision,'Historical measurements retain their actual tested revision');
 assert.equal(metrics.distributed_package.workflow_revision_hash,current.workflow_revision_hash,'Current distribution is identified separately from historical measurements');
 assert.equal(metrics.distributed_package.source_release,current.source_release);
 assert.equal(metrics.measured_package.source_release,'v0.5.2');
}
if(metrics.single_html)for(const arm of [...Object.values(metrics.single_html.baseline),...metrics.single_html.workflow_samples])
 assert(Math.abs(cost(arm,metrics.single_html.pricing_usd_per_million)-arm.cost_usd)<1e-9,'Single-page HTML cost');
for(const arm of [metrics.three_html_one_conversation.skill,metrics.three_html_one_conversation.workflow])
 assert(Math.abs(cost(arm,metrics.three_html_one_conversation.pricing_usd_per_million)-arm.cost_usd)<1e-9,'Batch HTML cost');
for(const artifact of metrics.three_html_one_conversation.artifacts??[]){
 const bytes=await readFile(resolve(root,'workflow_explanations/experiments',artifact.path));assert.equal(hash(bytes),artifact.sha256,'Paired HTML must remain byte-identical to measured output');
}
for(const stage of ['reuse','text'])for(const side of ['skill','workflow']){
 const arm=metrics.video[stage][side];
 assert(Math.abs(cost(arm,metrics.video.pricing_usd_per_million)-arm.cost_usd)<1e-9,'Video/text cost');
}
async function docs(directory){
 for(const entry of await readdir(directory,{withFileTypes:true})){
  if(entry.name==='.git'||directory===root&&entry.name==='_site')continue;
  const path=resolve(directory,entry.name);
  if(entry.isDirectory()){await docs(path);continue;}
  if(!entry.name.endsWith('.md'))continue;
  const location=relative(root,path).replaceAll('\\','/');
  assert(['README.md','README.zh-CN.md'].includes(location)||location.startsWith('workflow_explanations/'),
   'Keep package explanations in workflow_explanations/');
  const content=await readFile(path,'utf8');
  for(const match of content.matchAll(/!?\[[^\]]*\]\(([^)]+)\)/g)){
   const target=match[1].split('#')[0];
   if(!target||/^[a-z]+:/i.test(target))continue;
   const file=resolve(dirname(path),decodeURIComponent(target));
   assert(!relative(root,file).startsWith('..'),'Link outside package repository');
   await readFile(file);
  }
 }
}
await docs(root);
console.log('PASS final cost arithmetic and local document links');
