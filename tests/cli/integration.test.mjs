import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync, mkdirSync, rmSync, cpSync } from 'node:fs';
import path from 'node:path';
import { randomUUID } from 'node:crypto';

const source = path.resolve(import.meta.dirname, '../..');
const parent = path.dirname(source);
const cli = path.join(source, 'node_modules/@voyzu/cli/src/cli.mjs');
const name = 'cli-test-' + randomUUID().slice(0,8);
const root = path.join(parent, name);
const repository = 'https://github.com/chrisjameslennon/voyzu-applications';
const json = file => JSON.parse(readFileSync(file,'utf8'));
const file = relative => path.join(root,relative);
const config = () => json(file('voyzu.project.json'));
const apps = () => json(file('.generated/applications.json')).map(a=>a.name);
function run(cwd,args,success=true) {
  const installed = path.join(root, 'node_modules/@voyzu/cli/src/cli.mjs');
  const entry = cwd === root && existsSync(installed) ? installed : cli;
  const result = spawnSync(process.execPath,[entry,...args],{
    cwd, encoding:'utf8', timeout:240000, maxBuffer:16*1024*1024,
    env:{...process.env,PUPPETEER_SKIP_DOWNLOAD:'true'}
  });
  assert.ifError(result.error);
  assert.equal(result.signal,null);
  const output = result.stdout + result.stderr;
  if(success) assert.equal(result.status,0,args.join(' ')+'\n'+output);
  else assert.notEqual(result.status,0,args.join(' ')+'\n'+output);
  return output;
}
const voyzu = (...args) => run(root,args);
const reject = (...args) => run(root,args,false);
function present(relative) { assert.ok(existsSync(file(relative)),relative); }
function absent(relative) { assert.ok(!existsSync(file(relative)),relative); }

test('CLI integration against real project', {timeout:1200000}, async t=>{
  t.after(()=>rmSync(root,{recursive:true,force:true}));
  await t.test('help and version',()=>{
    for(const args of [[],['help'],['-h'],['--help']]) assert.match(run(parent,args),/create-project/);
    for(const flag of ['-v','--version']) assert.match(run(parent,[flag]),/\d+\.\d+\.\d+/);
  });
  await t.test('create-project --local-dir',()=>{
    run(parent,['create-project',repository+':get-started','--name',name,'--local-dir']);
    assert.equal(json(file('package.json')).name,name);
    for(const p of ['host/package.json','voyzu.project.json','libraries/runtime','node_modules/@voyzu/cli/package.json','node_modules/@voyzu/simple-cdl-parser/package.json','.generated/runtime.ts']) present(p);
    assert.ok(apps().includes('@voyzu/get-started'));
    assert.ok(apps().includes('@voyzu/voyzu-logo'));
    assert.equal(config().logo, '/@voyzu/voyzu-logo/voyzu_logo.svg');
    present('host/public/@voyzu/voyzu-logo/voyzu_logo.svg');
    absent('.env.example');
    absent('profiles');
    assert.ok(readFileSync(file('.env'),'utf8').split(/\r?\n/).includes('# VOYZU_DATABASE_URL=postgresql://postgres:postgres@localhost:5432/' + name));
    absent('.git');
    run(parent,['create-project',repository+':get-started','--name',name,'--local-dir'],false);
  });
  if(!existsSync(file('.generated/applications.json'))) return;
  await t.test('recursive SQL preflight', async () => {
    const { validateInstallation } = await import('../../libraries/runtime/src/lifecycle/preflight.ts');
    const app = file('preflight-fixture');
    const previous = process.env.VOYZU_DATABASE_URL;
    try {
      delete process.env.VOYZU_DATABASE_URL;
      mkdirSync(path.join(app,'install','nested','deep'), {recursive:true});
      validateInstallation(root,[app]);
      writeFileSync(path.join(app,'install','nested','deep','schema.SQL'),'SELECT 1;');
      assert.throws(() => validateInstallation(root,[app]), /Set VOYZU_DATABASE_URL/);
      process.env.VOYZU_DATABASE_URL = '   ';
      assert.throws(() => validateInstallation(root,[app]), /Set VOYZU_DATABASE_URL/);
      process.env.VOYZU_DATABASE_URL = 'postgresql://localhost/test';
      validateInstallation(root,[app]);
    } finally {
      if (previous === undefined) delete process.env.VOYZU_DATABASE_URL;
      else process.env.VOYZU_DATABASE_URL = previous;
      rmSync(app,{recursive:true,force:true});
    }
  });
  await t.test('compose, profile options and explicit project',()=>{
    const initial = readFileSync(file('voyzu.project.json'),'utf8');
    voyzu('compose');
    assert.equal(readFileSync(file('voyzu.project.json'),'utf8'),initial);
    mkdirSync(file('profiles'));
    const { composedFromProfile, meta, voyzu: settings, ...profile } = JSON.parse(initial);
    writeFileSync(file('profiles/get-started.json'),JSON.stringify(profile));
    voyzu('compose','get-started');
    assert.deepEqual(config().voyzu, settings);
    assert.equal(config().meta.sourceProfile,'profiles/get-started.json');
    assert.equal(new Date(config().meta.timeCreated).toISOString(),config().meta.timeCreated);
    const before=readFileSync(file('voyzu.project.json'),'utf8');
    voyzu('compose');
    assert.equal(readFileSync(file('voyzu.project.json'),'utf8'),before);
    run(parent,['compose','--profile','profiles/get-started.json','--project',root]);
    for(const p of ['.generated/page-routes/index.ts','.generated/http-api-routes/index.ts','.generated/navigation/metadata.json','.generated/data-model.csn.json','.generated/data-model.flow.json']) present(p);
    const saved=readFileSync(file('voyzu.project.json'),'utf8');
    reject('compose','missing-profile');
    assert.equal(readFileSync(file('voyzu.project.json'),'utf8'),saved);
    assert.match(voyzu('list-apps'),/@voyzu\/get-started/);
    assert.match(run(parent,['list-apps','--project',root]),/@voyzu\/get-started/);
    voyzu('deps','validate');
    run(parent,['deps','validate','--project',root]);
  });
  await t.test('fetch-app, install and uninstall by folder and package name',()=>{
    const before=readFileSync(file('voyzu.project.json'),'utf8');
    voyzu('fetch-app',repository+':@voyzu/application-template');
    present('applications/application-template/application.ts');
    assert.equal(readFileSync(file('voyzu.project.json'),'utf8'),before);
    assert.ok(!apps().includes('@voyzu/application-template'));
    reject('fetch-app','application-template');
    voyzu('install','application-template');
    assert.ok(apps().includes('@voyzu/application-template'));
    voyzu('uninstall','@voyzu/application-template');
    assert.ok(!apps().includes('@voyzu/application-template'));
    present('applications/application-template/application.ts');
  });
  await t.test('create-app, scripts, public assets and lifecycle hooks',()=>{
    voyzu('create-app','@integration/example');
    const app='applications/integration-example';
    assert.equal(json(file(app+'/package.json')).name,'@integration/example');
    assert.ok(apps().includes('@integration/example'));
    present(app+'/modules/welcome/page.tsx');
    reject('create-app','@integration/example');
    mkdirSync(file(app+'/scripts'),{recursive:true});
    mkdirSync(file(app+'/assets'),{recursive:true});
    writeFileSync(file(app+'/assets/check.txt'),'asset');
    writeFileSync(file(app+'/scripts/check.ts'),"import {writeFileSync} from 'node:fs'; export function run(ctx:any){writeFileSync(ctx.applicationRoot+'/script-result.json',JSON.stringify(ctx.args));}");
    writeFileSync(file(app+'/application.ts'),"import {writeFileSync} from 'node:fs'; export default {scripts:'./scripts',publicAssets:'./assets',install(ctx:any){writeFileSync(ctx.applicationRoot+'/installed.txt','yes');},uninstall(ctx:any){writeFileSync(ctx.projectRoot+'/integration-example-purge.json',JSON.stringify(ctx.purge));}};");
    voyzu('install','@integration/example');
    assert.equal(readFileSync(file(app+'/installed.txt'),'utf8'),'yes');
    assert.equal(readFileSync(file('host/public/@integration/example/check.txt'),'utf8'),'asset');
    assert.match(voyzu('list-scripts','integration-example'),/check/);
    absent(app+'/script-result.json');
    voyzu('run-script','@integration/example','check','--','--force','hello world');
    assert.deepEqual(json(file(app+'/script-result.json')),['--force','hello world']);
    voyzu('run-script','integration-example','check');
    assert.deepEqual(json(file(app+'/script-result.json')),[]);
    reject('run-script','integration-example','missing');
    voyzu('install');
    voyzu('uninstall','integration-example');
    assert.equal(json(file('integration-example-purge.json')),false);
    absent('host/public/@integration/example/check.txt');
    present(app+'/application.ts');
    voyzu('install','integration-example');
    voyzu('uninstall','@integration/example','--purge');
    assert.equal(json(file('integration-example-purge.json')),true);
    absent(app);
    assert.ok(!apps().includes('@integration/example'));
    reject('uninstall',config().authenticatingApplication);
  });
  await t.test('add-app and unscoped create-app',()=>{
    // The earlier uninstall retains source; remove the fixture before testing add-app.
    rmSync(file('applications/application-template'), {recursive:true,force:true});
    voyzu('add-app','application-template');
    present('applications/application-template/application.ts');
    assert.ok(apps().includes('@voyzu/application-template'));
    voyzu('create-app','plain-example');
    assert.equal(json(file('applications/plain-example/package.json')).name,'plain-example');
    assert.ok(apps().includes('plain-example'));
  });
  await t.test('compile-model all output options and folder merge',()=>{
    const variants=[['', ['csn.json','sql','ts','typebox.ts','flow.json']],['--csnOnly',['csn.json']],['--sqlOnly',['sql']],['--tsOnly',['ts']],['--typeboxOnly',['typebox.ts']],['--flowOnly',['flow.json']],['--sap-compatible',['sql']]];
    for(const [flag,extensions] of variants){
      const folder=file('model-'+(flag||'all').replaceAll('-',''));
      mkdirSync(folder,{recursive:true});
      const model=path.join(folder,'sample.cds');
      writeFileSync(model,'entity Sample { key id: Integer; name: String(50); }');
      voyzu('compile-model',model,...(flag?[flag]:[]));
      for(const ext of extensions) assert.ok(existsSync(path.join(folder,'.generated/sample/sample.'+ext)),flag+' '+ext);
      if(extensions.includes('csn.json')) assert.ok(json(path.join(folder,'.generated/sample/sample.csn.json')).definitions.Sample);
      if(extensions.includes('flow.json')) assert.ok(json(path.join(folder,'.generated/sample/sample.flow.json')).nodes.some(n=>n.id==='Sample'));
      if(extensions.includes('sql')) assert.match(readFileSync(path.join(folder,'.generated/sample/sample.sql'),'utf8'),/CREATE TABLE/i);
    }
    const folder=file('model-all');
    voyzu('compile-model',folder);
    present('model-all/.generated/merged/merged.csn.json');
    reject('compile-model',folder,'--csnOnly','--sqlOnly');
  });
  await t.test('local dependency installation and copying',()=>{
    for(const args of [['install-local-deps','--source',parent],['copy-local-deps','--source',parent],['install-local-deps'],['copy-local-deps']]){
      voyzu(...args);
      for(const pkg of ['cli','simple-cdl-parser']) assert.equal(json(file('node_modules/@voyzu/'+pkg+'/package.json')).version,json(path.join(parent,'voyzu-'+pkg,'package.json')).version);
    }
    voyzu('compose');
  });
});
