import { readFileSync } from 'node:fs';
import { expect,it } from 'vitest';
import sharp from 'sharp';
import { extractBestIcoBlob,inspectInputImage,prepareWriterImage } from '../src/scripts/writer/images';
it('JPEG、PNG、WebP 解码之前读取真实尺寸，不相信扩展名',async()=>{
  const image=sharp({create:{width:17,height:23,channels:4,background:'#aa998880'}});
  for(const bytes of [await image.clone().png().toBuffer(),await image.clone().jpeg().withMetadata({orientation:6}).toBuffer(),await image.clone().webp().toBuffer()])expect(inspectInputImage(new Uint8Array(bytes))).toEqual({width:17,height:23});
  expect(()=>inspectInputImage(new TextEncoder().encode('<svg/>'))).toThrow();
});
it('支持多帧 ICO 校验并提取分辨率最高的 PNG/BMP 帧',async()=>{
  const ico=new Uint8Array(readFileSync('public/favicon.ico'));
  expect(inspectInputImage(ico)).toEqual({width:48,height:48});
  const pngBlob=extractBestIcoBlob(ico);
  expect(pngBlob?.type).toBe('image/png');
  expect(inspectInputImage(new Uint8Array(await pngBlob!.arrayBuffer()))).toEqual({width:48,height:48});

  // 构造双帧 BMP-DIB ICO（16x16 与 64x64），确认挑出 64x64 并打包成单帧 ICO
  const makeDib=(w:number,h:number)=>{
    const buf=new Uint8Array(40),v=new DataView(buf.buffer);
    v.setUint32(0,40,true);v.setInt32(4,w,true);v.setInt32(8,h*2,true);v.setUint16(12,1,true);v.setUint16(14,32,true);
    return buf;
  };
  const d1=makeDib(16,16),d2=makeDib(64,64);
  const bmpIco=new Uint8Array(6+32+d1.length+d2.length),bv=new DataView(bmpIco.buffer);
  bmpIco.set([0,0,1,0,2,0],0);
  bmpIco.set([16,16,0,0,1,0,32,0],6);bv.setUint32(14,d1.length,true);bv.setUint32(18,38,true);
  bmpIco.set([64,64,0,0,1,0,32,0],22);bv.setUint32(30,d2.length,true);bv.setUint32(34,38+d1.length,true);
  bmpIco.set(d1,38);bmpIco.set(d2,38+d1.length);
  expect(inspectInputImage(bmpIco)).toEqual({width:64,height:64});
  const singleBlob=extractBestIcoBlob(bmpIco);
  expect(singleBlob?.type).toBe('image/x-icon');
  expect(inspectInputImage(new Uint8Array(await singleBlob!.arrayBuffer()))).toEqual({width:64,height:64});

  expect(()=>inspectInputImage(ico.slice(0,20))).toThrow('ICO');
});
it('超原图字节、超解码像素和动画头在创建位图之前拒绝',async()=>{
  const png=new Uint8Array(await sharp({create:{width:1,height:1,channels:3,background:'#fff'}}).png().toBuffer());
  const large=png.slice(),view=new DataView(large.buffer);view.setUint32(16,10000);view.setUint32(20,10000);expect(()=>inspectInputImage(large)).toThrow('4000 万像素');
  const animation=png.slice();animation.set(new TextEncoder().encode('acTL'),12);expect(()=>inspectInputImage(animation)).toThrow('动画');
  await expect(prepareWriterImage(new Blob([new Uint8Array(20*1024*1024+1)]))).rejects.toThrow('20 MiB');
});
