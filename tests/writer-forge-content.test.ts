import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { planChanges, readPost } from '../src/lib/writer/content';
import { validateTarget, validateWriterValue } from '../src/lib/writer/model';

const base=(text:string)=>({commit:'1'.repeat(40),blobSha:'2'.repeat(40),text});
const textOf=(changes:ReturnType<typeof planChanges>)=>new TextDecoder().decode(changes[0].bytes);
const project={fields:{title:'桌面小机器人',summary:'第一次装配',tagline:'从一个轮子开始',category:'硬件',status:'制作中',order:3,tags:['手作'],visual:'image',effect:'stack',images:[],links:[]},body:'## 装配记录\n',assets:[]};

describe('造物台项目发布保持自己的内容契约',()=>{
  it('项目接收写作台的配对删除线，带属性或未配对的标签继续拒绝',()=>{
    const original=readFileSync('content/projects/northcedar/index.md','utf8'),value=readPost(original);
    value.body='这是<del>***旧字***</del>。';
    expect(readPost(textOf(planChanges({kind:'project',key:'northcedar',base:base(original),value},original,new Map()))).body).toContain('<del>***旧字***</del>');
    for(const body of ['<del onclick="x">字</del>','<del>字','</del>字','<del>a `</del>`'])expect(()=>planChanges({kind:'project',key:'northcedar',base:base(original),value:{...value,body}},original,new Map())).toThrow();
  });
  it.each(['\n','\r\n'])('原项目以分隔符结束且没有末尾换行时仍能新增正文（%j）',newline=>{
    const original=/^---\r?\n[\s\S]*?^---[ \t]*(?:\r?\n|$)/m.exec(readFileSync('content/projects/northcedar/index.md','utf8'))![0].replace(/\r?\n/g,newline).trimEnd();
    const value=readPost(original);expect(value.body).toBe('');value.body=`新增正文${newline}`;
    const output=textOf(planChanges({kind:'project',key:'northcedar',base:base(original),value},original,new Map()));
    expect(readPost(output).body).toBe(value.body);
  });
  it('新项目的封面、暗色替图和正文图片进入当前项目，保留代码示例原样',()=>{
    const bytes=new Uint8Array([10,20,30]),sha=createHash('sha256').update(bytes).digest('hex'),ref='writer-asset:'+sha;
    const value={...project,fields:{...project.fields,images:[{src:ref,darkSrc:ref,alt:'装配后的机器人'}]},body:`![结构](${ref})\n\n![引用图][封面]\n\n[封面]: ${ref}\n\n\`![例子](${ref})\`\n`,assets:[{sha256:sha,alt:'结构'}]};
    const changes=planChanges({kind:'project',key:'small-robot',base:null,value},null,new Map([[sha,bytes]]));
    expect(changes.map(c=>c.path)).toEqual(['content/projects/small-robot/index.md',`content/projects/small-robot/writer-${sha}.webp`]);
    const published=readPost(textOf(changes));
    expect(published.fields.images).toEqual([{src:`./writer-${sha}.webp`,darkSrc:`./writer-${sha}.webp`,alt:'装配后的机器人'}]);
    expect(published.body).toContain(`![结构](./writer-${sha}.webp)`);
    expect(published.body).toContain(`[封面]: ./writer-${sha}.webp`);
    expect(published.body).toContain(`\`![例子](${ref})\``);
    expect(published.fields.draft).toBeUndefined();expect(published.fields.updated).toBeUndefined();
  });
  it('正文图片与图库采用同一目录边界，引用式图片也检查，代码示例不当成配图',()=>{
    const value=readPost(readFileSync('content/projects/northcedar/index.md','utf8'));
    for(const source of ['../other/secret.webp','./../other/secret.webp','https://example.com/pixel.webp']){
      for(const body of [`![跨界](${source})`,`![跨界][图片]\n\n[图片]: ${source}`])expect(()=>planChanges({kind:'project',key:'safe-project',base:null,value:{...value,body}},null,new Map()),body).toThrow();
    }
    for(const body of ['<!-- 说明 --> <img src="https://example.com/pixel.webp">','<!--\n说明\n--> <img src="../other/a.webp">','<svg><image href="../other/a.webp" /></svg>','<video poster="https://example.com/pixel.webp"></video>'])expect(()=>planChanges({kind:'project',key:'safe-project',base:null,value:{...value,body}},null,new Map()),body).toThrow();
    for(const body of ['<a href="javascript:alert(1)">打开</a>','<div style="background:url(https://example.com/pixel.png)">正文</div>','<meta http-equiv="refresh" content="0;url=https://example.com/">','[不安全](http://example.com/)','[凭据](https://u:p@example.com/)'])expect(()=>planChanges({kind:'project',key:'safe-project',base:null,value:{...value,body}},null,new Map()),body).toThrow();
    for(const body of ['<!--> <img src="https://example.com/a.png">','<!---> <a href="javascript:alert(1)">打开</a>','<!-- 说明 --!> <img src="https://example.com/a.png">'])expect(()=>planChanges({kind:'project',key:'safe-project',base:null,value:{...value,body}},null,new Map()),body).toThrow();
    const body='![合法](<./机器人 正面.webp>)\n\n`![示例](../secret.webp)`\n\n```md\n![示例](https://example.com/pixel.webp)\n```\n';
    expect(readPost(textOf(planChanges({kind:'project',key:'safe-project',base:null,value:{...value,body}},null,new Map()))).body).toBe(body);
  });
  it.each(['\n','\r\n'])('既有界面模型可以无损保存，改正文保留preview、未知字段和注释（%j）',newline=>{
    const source=readFileSync('content/projects/northcedar/index.md','utf8').replace(/\r?\n/g,newline).replace(/^---\r?\n/,`---${newline}# 原注释${newline}custom: {keep: yes}${newline}`);
    expect(source).toContain(`# 原注释${newline}`);expect(source).toContain('custom: {keep: yes}');
    const value=readPost(source);
    expect(textOf(planChanges({kind:'project',key:'northcedar',base:base(source),value},source,new Map()))).toBe(source);
    value.body+=`${newline}新的制作记录${newline}`;
    const output=textOf(planChanges({kind:'project',key:'northcedar',base:base(source),value},source,new Map()));
    expect(output).toContain(`# 原注释${newline}`);expect(output).toContain('custom: {keep: yes}');
    expect(readPost(output).fields.preview).toEqual(value.fields.preview);expect(readPost(output).fields.visual).toBe('site');
    expect(()=>planChanges({kind:'project',key:'northcedar',base:base(source),value},source+'外部更新',new Map())).toThrow();
  });
  it('无封面、非法链接、越界配图、未知上传引用或任意页面路径不能发布',()=>{
    expect(()=>planChanges({kind:'project',key:'new-one',base:null,value:project},null,new Map())).toThrow();
    for(const src of ['../secret.webp','./a/../../secret.webp','https://other.example/a.webp','C:/secret.png']){
      const value={...project,fields:{...project.fields,images:[{src,alt:'图'}]}};
      expect(()=>planChanges({kind:'project',key:'new-one',base:null,value},null,new Map()),src).toThrow();
    }
    expect(()=>validateTarget('forge','about')).toThrow();
    expect(validateTarget('forge','forge')).toEqual({kind:'forge',key:'forge'});
    expect(validateTarget('project','small-robot')).toEqual({kind:'project',key:'small-robot'});
  });
});

describe('造物台单页文案发布',()=>{
  it.each(['--- \t\n','--- \t\r\n','---'])('只改资料时保留原结束分隔符（%j）',ending=>{
    const original=readFileSync('content/pages/forge.md','utf8').replace(/---[ \t]*(?:\r?\n)?$/,ending);
    const value=readPost(original);value.fields.topline='只修改页头';
    const output=textOf(planChanges({kind:'forge',key:'forge',base:base(original),value},original,new Map()));
    expect(output.endsWith(ending)).toBe(true);expect(readPost(output).body).toBe(value.body);
  });
  it.each([
    ['LF','\n','\n'],
    ['CRLF','\r\n','\r\n'],
    ['CRLF资料与LF正文','\r\n','\n'],
    ['LF资料与混合正文','\n','\r\n第二行\n'],
  ])('只改资料时，未编辑的正文保留原字节（%s）',(_label,newline,bodyNewline)=>{
    const original=readFileSync('content/pages/forge.md','utf8').replace(/\r?\n/g,newline)+`正文第一行${bodyNewline}正文末行${bodyNewline}`;
    const value=readPost(original);
    expect(textOf(planChanges({kind:'forge',key:'forge',base:base(original),value},original,new Map()))).toBe(original);
    value.fields.topline='只修改页头';
    const output=readPost(textOf(planChanges({kind:'forge',key:'forge',base:base(original),value},original,new Map())));
    expect(output.fields.topline).toBe('只修改页头');expect(output.body).toBe(value.body);
  });
  it('只修改固定页面的已编辑字段，工作手记换行可往返，保留未知字段和正文',()=>{
    const original=readFileSync('content/pages/forge.md','utf8')+'\n原有页面正文\n',value=readPost(original);
    value.fields.topline='从新的念头开始';
    value.fields.notes=[{title:'机器人计划',text:'先装配底盘\n再做转向：保留"引号"'}];
    const changes=planChanges({kind:'forge',key:'forge',base:base(original),value},original,new Map());
    expect(changes.map(c=>c.path)).toEqual(['content/pages/forge.md']);
    const output=readPost(textOf(changes));expect(output.body).toBe(value.body);expect(output.fields.notes).toEqual(value.fields.notes);
    expect(output.fields.date).toBeUndefined();expect(output.fields.draft).toBeUndefined();
    const bad=structuredClone(value);bad.fields.stages=['只有一条'];expect(()=>planChanges({kind:'forge',key:'forge',base:base(original),value:bad},original,new Map())).toThrow();
    expect(()=>planChanges({kind:'forge',key:'forge',base:base(original),value},original+'别处修改',new Map())).toThrow();
  });
  it('资料里的列表被顶格写出时也能安全写回',()=>{
    const original=readFileSync('content/pages/forge.md','utf8').replace(/^ {2}(?=- |  )/gm,'');
    const value=readPost(original);
    value.fields.notes=[{title:'顶格也能改',text:'正文'}];
    const output=textOf(planChanges({kind:'forge',key:'forge',base:base(original),value},original,new Map()));
    expect(readPost(output).fields.notes).toEqual(value.fields.notes);
    expect(output).toContain('\n  [{');
  });
  it('页面文案不接受上传图片，新项目允许亮暗图和正文图共用既有配额',()=>{
    const value={fields:{},body:'',assets:[{sha256:'a'.repeat(64),alt:'多余的图'}]};
    expect(()=>validateWriterValue('forge',value)).toThrow();
    expect(validateWriterValue('project',{...value,assets:Array.from({length:12},(_,i)=>({sha256:i.toString(16).padStart(64,'0'),alt:'项目图'}))}).assets).toHaveLength(12);
  });
  it('友链页支持导入编辑与新增友链，校验链接合法性并保留头部注释与未编辑字段',()=>{
    expect(validateTarget('forge','links')).toEqual({kind:'forge',key:'links'});
    const original=readFileSync('content/pages/links.md','utf8');
    const value=readPost(original);
    const groups=structuredClone(value.fields.groups as Array<{title:string;note?:string;items:Array<{name:string;href:string;desc?:string}>}>);
    groups[0].items.push({name:'新邻居',href:'https://friend.example.com/',desc:'常来串门'});
    value.fields.groups=groups;
    const changes=planChanges({kind:'forge',key:'links',base:base(original),value},original,new Map());
    expect(changes.map(c=>c.path)).toEqual(['content/pages/links.md']);
    const output=textOf(changes);
    expect(output).toContain('# 友链页内容');
    const parsed=readPost(output);
    expect(parsed.fields.mine).toEqual(value.fields.mine);
    expect(parsed.fields.apply).toEqual(value.fields.apply);
    expect((parsed.fields.groups as typeof groups)[0].items.at(-1)).toEqual({name:'新邻居',href:'https://friend.example.com/',desc:'常来串门'});
    const badValue=structuredClone(value);
    (badValue.fields.groups as typeof groups)[0].items[0].href='javascript:alert(1)';
    expect(()=>planChanges({kind:'forge',key:'links',base:base(original),value:badValue},original,new Map())).toThrow();

    // 上传友链头像：导出至 public/avatars/friends/writer-<sha>.webp 并替换为 /avatars/friends/writer-<sha>.webp，同时保留既有 willowxi 与本站头像
    const bytes=new Uint8Array([1,2,3,4]),sha=createHash('sha256').update(bytes).digest('hex'),ref='writer-asset:'+sha;
    const withAvatar=structuredClone(value);
    const g2=withAvatar.fields.groups as Array<{title:string;note?:string;items:Array<{name:string;href:string;avatar?:string;desc?:string}>}>;
    g2[0].items.at(-1)!.avatar=ref;
    withAvatar.assets=[{sha256:sha,alt:'友链头像'}];
    const avatarChanges=planChanges({kind:'forge',key:'links',base:base(original),value:withAvatar},original,new Map([[sha,bytes]]));
    expect(avatarChanges.map(c=>c.path)).toEqual(['content/pages/links.md',`public/avatars/friends/writer-${sha}.webp`]);
    const parsedAvatar=readPost(textOf(avatarChanges));
    expect((parsedAvatar.fields.mine as {avatar?:string}).avatar).toBe('https://northcedar.top/my-avatar');
    const firstGroup=(parsedAvatar.fields.groups as typeof g2)[0];
    expect(firstGroup.items[0].avatar).toBe('/avatars/friends/willowxi.jpg');
    expect(firstGroup.items.at(-1)!.avatar).toBe(`/avatars/friends/writer-${sha}.webp`);
  });

  it('资源页保持前导注释与结构，支持增删分类、更新导语并导出封面图到 public/resources/covers/',()=>{
    const original=readFileSync('content/pages/resources.md','utf8'),value=readPost(original);
    value.fields.intro='测试后的资源页导语';
    const bytes=new Uint8Array([5,6,7,8]),sha=createHash('sha256').update(bytes).digest('hex'),ref='writer-asset:'+sha;
    const groups=value.fields.groups as Array<{title:string;note?:string;items:Array<Record<string,unknown>>}>;
    const baseTitles=groups.map(g=>g.title);
    groups[0].items[0].cover=ref;
    groups.push({
      title:'设计素材',
      note:'图标与配色灵感',
      items:[{name:'Lucide Icons',href:'https://lucide.dev/',summary:'干净一致的矢量图标库',badge:'SVG',cta:'前往浏览',tags:['图标','开源']}],
    });
    groups.push({title:'空分类占位',items:[]});
    value.assets=[{sha256:sha,alt:'资源封面'}];

    const changes=planChanges({kind:'forge',key:'resources',base:base(original),value},original,new Map([[sha,bytes]]));
    expect(changes.map(c=>c.path)).toEqual(['content/pages/resources.md',`public/resources/covers/writer-${sha}.webp`]);
    const output=textOf(changes);
    expect(output).toContain('# 资源页内容');
    const parsed=readPost(output);
    expect(parsed.fields.intro).toBe('测试后的资源页导语');
    const savedGroups=parsed.fields.groups as typeof groups;
    expect(savedGroups.map(g=>g.title)).toEqual([...baseTitles,'设计素材','空分类占位']);
    expect(savedGroups[0].items[0].cover).toBe(`/resources/covers/writer-${sha}.webp`);
    expect(savedGroups.at(-1)!.items).toEqual([]);

    const badValue=structuredClone(value);
    (badValue.fields.groups as typeof groups)[0].items[0].href='javascript:alert(1)';
    expect(()=>planChanges({kind:'forge',key:'resources',base:base(original),value:badValue},original,new Map())).toThrow();
  });
});
